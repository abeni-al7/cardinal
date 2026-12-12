package api

import (
	"bytes"
	"encoding/json"
	"errors"
	"fmt"
	"math"
	"regexp"
	"strings"
	"unicode/utf8"
)

// The case document the page shares, mirrored from core/src/share.ts
// (toShared, checkShared). Its text is a metrics page the page wrote itself:
// a TYPE line per family and one sample per series, every label value
// replaced by a stand-in of the same shape, every sample value 0. The server
// accepts only text of that form, so a client that skipped the rewrite cannot
// store real label values, HELP text or sample values here.

const (
	maxTitle   = 120
	maxText    = 2_000_000
	maxLines   = 25_000
	maxTargets = 100_000
	maxPrice   = 1_000_000
)

var (
	typeLine   = regexp.MustCompile(`^# TYPE [a-zA-Z_:][a-zA-Z0-9_:]* (?:counter|gauge|histogram|summary|gaugehistogram|info|stateset|untyped)$`)
	sampleLine = regexp.MustCompile(`^([a-zA-Z_:][a-zA-Z0-9_:]*)(?:\{(.*)\})? 0$`)
	labelPair  = regexp.MustCompile(`^([a-zA-Z_][a-zA-Z0-9_]*)="([^"\\]*)"$`)
	// standIn is every value toShared writes: v<n>, a made-up UUID, hex or
	// number, user<n>@example.com, a 10.x address, a timestamp from the year
	// 2000, a path of p<i> and numeric segments, or a bucket or quantile bound.
	standIn = regexp.MustCompile(`^(?:v\d+|00000000-0000-4000-8000-[0-9a-f]{12}|f[0-9a-f]{15}|\d+|user\d+@example\.com|10\.\d{1,3}\.\d{1,3}\.\d{1,3}|2000-01-\d\dT\d\d:\d\d:\d\d\.000Z|(?:/(?:p\d+|\d+)?)+|[-+]?(?:\d+(?:\.\d+)?(?:[eE][-+]?\d+)?|Inf))$`)
)

type Fleet struct {
	Targets float64  `json:"targets"`
	Price   *float64 `json:"price,omitempty"`
}

type Case struct {
	V     int    `json:"v"`
	Title string `json:"title"`
	Text  string `json:"text"`
	Fleet Fleet  `json:"fleet"`
}

var errBadCase = errors.New("bad case")

func bad(format string, a ...any) error {
	return fmt.Errorf("%w: %s", errBadCase, fmt.Sprintf(format, a...))
}

// length counts UTF-16 code units, as JavaScript's String.length does, so the
// limits here match the page's.
func length(s string) int {
	n := 0
	for _, r := range s {
		if r > 0xffff {
			n += 2
		} else {
			n++
		}
	}
	return n
}

func printable(s string, max int) bool {
	if !utf8.ValidString(s) || length(s) > max {
		return false
	}
	for _, r := range s {
		if r < 0x20 && r != '\t' {
			return false
		}
	}
	return true
}

// decodeCase parses and checks a request body, returning the canonical
// encoding to store.
func decodeCase(body []byte) ([]byte, error) {
	dec := json.NewDecoder(bytes.NewReader(body))
	dec.DisallowUnknownFields()
	var c Case
	if err := dec.Decode(&c); err != nil {
		return nil, bad("not a Cardinal case")
	}
	if dec.More() {
		return nil, bad("trailing data after the case")
	}
	if err := c.check(); err != nil {
		return nil, err
	}
	return json.Marshal(c)
}

func (c *Case) check() error {
	if c.V != 1 {
		return bad("unknown case version")
	}
	if !printable(c.Title, maxTitle) {
		return bad("the title is too long or has control characters")
	}
	if t := c.Fleet.Targets; math.IsNaN(t) || t < 1 || t > maxTargets || t != math.Trunc(t) {
		return bad("targets must be a whole number from 1 to %d", maxTargets)
	}
	if p := c.Fleet.Price; p != nil && (math.IsNaN(*p) || *p < 0 || *p > maxPrice) {
		return bad("the price is out of range")
	}
	if !utf8.ValidString(c.Text) || len(c.Text) > maxText || strings.TrimSpace(c.Text) == "" {
		return bad("the page is empty or too long")
	}
	lines := strings.Split(strings.TrimSuffix(c.Text, "\n"), "\n")
	if len(lines) > maxLines {
		return bad("too many lines")
	}
	for i, line := range lines {
		if err := checkLine(line); err != nil {
			return bad("line %d: %s", i+1, err)
		}
	}
	return nil
}

func checkLine(line string) error {
	if strings.HasPrefix(line, "#") {
		if !typeLine.MatchString(line) {
			return errors.New("only TYPE lines are kept")
		}
		return nil
	}
	m := sampleLine.FindStringSubmatch(line)
	if m == nil {
		return errors.New("not a sample of value 0")
	}
	if m[2] == "" {
		return nil
	}
	for _, pair := range strings.Split(m[2], ",") {
		p := labelPair.FindStringSubmatch(pair)
		if p == nil {
			return errors.New("a label is malformed")
		}
		if !standIn.MatchString(p[2]) {
			return fmt.Errorf("label %s holds a value that is not a stand-in", p[1])
		}
	}
	return nil
}
