/* Code Editor sample files.
   Real shapes from the app, written to fit a 340px editor column: short lines,
   one statement per line. Token lists are [start, end, kind]. */

(function (root) {
  "use strict";

  const FILES = {
    "code-1": {
      lang: "Kotlin",
      lines: [
        ["package app.codeeditor", [[0, 7, "kw"], [8, 11, "typ"]]],
        ["", []],
        ["import android.text.TextWatcher", [[0, 6, "kw"], [7, 14, "typ"], [15, 22, "typ"], [23, 34, "typ"]]],
        ["", []],
        ["/**", [["cmt"]]],
        [" * Caches a line index so a scroll", [["cmt"]]],
        [" * does not rescan the whole file.", [["cmt"]]],
        [" */", [["cmt"]]],
        ["class LineIndex {", [[0, 5, "kw"], [6, 15, "typ"]]],
        ["", []],
        ["    private val marks =", [[4, 11, "kw"], [16, 21, "fn"]]],
        ["        ArrayList<Mark>()", [[8, 16, "typ"], [17, 21, "typ"]]],
        ["", []],
        ["    fun reset() {", [[4, 7, "kw"], [8, 13, "fn"]]],
        ["        marks.clear()", [[8, 13, "fn"]]],
        ["        marks.add(Mark(0, 1, 0))", [[8, 11, "fn"], [18, 22, "typ"], [23, 24, "num"], [26, 27, "num"], [29, 30, "num"]]],
        ["    }", []],
        ["", []],
        ["    fun lineOf(", [[4, 7, "kw"], [8, 14, "fn"]]],
        ["        text: CharSequence,", [[8, 12, "typ"], [14, 26, "typ"]]],
        ["        at: Int", [[8, 11, "typ"], [13, 16, "typ"]]],
        ["    ): Int {", [[7, 10, "typ"]]],
        ["        var last = marks.last()", [[8, 11, "kw"]]],
        ["        if (at < last.at) reset()", [[8, 10, "kw"], [11, 13, "typ"], [23, 28, "fn"]]],
        ["", []],
        ["        var line = last.line", [[8, 11, "kw"]]],
        ["        while (last.at < at) {", [[8, 13, "kw"]]],
        ["            if (text[last.at] == '\\n')", [[12, 14, "kw"], [29, 33, "str"]]],
        ["                line++", []],
        ["            last = last.next(text)", [[12, 16, "typ"], [28, 32, "fn"]]],
        ["        }", []],
        ["", []],
        ["        return line", [[8, 14, "kw"]]],
        ["    }", []],
        ["}", []]
      ]
    },

    "code-2": {
      lang: "Markdown",
      lines: [
        ["# Code Editor", [[0, 1, "pun"], [2, 13, "kw"]]],
        ["", []],
        ["A code and plain-text editor", []],
        ["for **Android**.", [[5, 14, "kw"]]],
        ["", []],
        ["## Features", [[0, 2, "pun"], [3, 11, "kw"]]],
        ["", []],
        ["- Syntax highlighting", [[0, 1, "pun"]]],
        ["  for 30+ languages", []],
        ["- Tabbed editing", [[0, 1, "pun"]]],
        ["  with line numbers", []],
        ["- Find and replace,", [[0, 1, "pun"]]],
        ["  including regex", []],
        ["- Eight themes,", [[0, 1, "pun"]]],
        ["  light and dark", []],
        ["", []],
        ["## Install", [[0, 2, "pun"], [3, 10, "kw"]]],
        ["", []],
        ["Download the signed APK", []],
        ["and open it on Android 7.0+.", []],
        ["", []],
        ["```sh", [[0, 3, "pun"]]],
        ["./gradlew assembleDebug", [[0, 9, "str"]]],
        ["```", [[0, 3, "pun"]]],
        ["", []],
        ["The APK lands in", []],
        ["`app/build/outputs/`.", [[0, 20, "str"]]],
        ["", []],
        ["> Files over 24 MB are", [[0, 1, "cmt"]]],
        ["> rejected before loading.", [["cmt"]]]
      ]
    },

    "code-3": {
      lang: "Rust",
      lines: [
        ["use std::ops::Range;", [[0, 3, "kw"], [4, 8, "typ"], [12, 17, "typ"]]],
        ["", []],
        ["/// Linear scan: no regex, no alloc.", [["cmt"]]],
        ["pub fn find_all(", [[0, 3, "kw"], [4, 6, "kw"], [7, 15, "fn"]]],
        ["    hay: &str,", [[4, 7, "typ"], [9, 12, "typ"]]],
        ["    needle: &str,", [[4, 10, "typ"], [12, 15, "typ"]]],
        ["    case: bool,", [[4, 8, "typ"], [10, 14, "typ"]]],
        [") -> Vec<Range<usize>> {", [[0, 1, "pun"], [5, 8, "typ"], [9, 14, "typ"], [15, 20, "typ"]]],
        ["    let mut out = Vec::new();", [[4, 7, "kw"], [8, 11, "kw"], [17, 20, "typ"], [21, 24, "fn"]]],
        ["    let mut i = 0;", [[4, 7, "kw"], [8, 11, "kw"], [15, 16, "num"]]],
        ["", []],
        ["    while i < hay.len() {", [[4, 9, "kw"], [19, 22, "fn"]]],
        ["        let w = &hay[i..];", [[8, 11, "kw"]]],
        ["        let hit = if case {", [[8, 11, "kw"], [14, 17, "kw"], [18, 20, "kw"], [21, 25, "kw"]]],
        ["            w.starts_with(needle)", [[13, 24, "fn"]]],
        ["        } else {", [[10, 14, "kw"]]],
        ["            w.eq_ignore_case(needle)", [[13, 27, "fn"]]],
        ["        };", []],
        ["", []],
        ["        if hit {", [[8, 10, "kw"]]],
        ["            out.push(i..i + 2);", [[12, 16, "fn"], [25, 26, "num"]]],
        ["        }", []],
        ["        i += 1;", [[11, 12, "num"]]],
        ["    }", []],
        ["", []],
        ["    out", []],
        ["}", []]
      ]
    },

    "code-4": {
      lang: "JSON",
      lines: [
        ["{", []],
        ["  \"name\": \"Midnight\",", [[2, 8, "typ"], [10, 20, "str"]]],
        ["  \"dark\": true,", [[2, 8, "typ"], [10, 14, "kw"]]],
        ["  \"bg\": \"#0F1117\",", [[2, 6, "typ"], [8, 17, "str"]]],
        ["  \"surface\": \"#151823\",", [[2, 11, "typ"], [13, 22, "str"]]],
        ["  \"text\": \"#D5DAE8\",", [[2, 8, "typ"], [10, 19, "str"]]],
        ["  \"accent\": \"#7AA2F7\",", [[2, 10, "typ"], [12, 21, "str"]]],
        ["  \"gutter\": \"#454D63\",", [[2, 10, "typ"], [12, 21, "str"]]],
        ["", []],
        ["  \"tokens\": {", [[2, 10, "typ"]]],
        ["    \"keyword\": \"#BB9AF7\",", [[4, 13, "typ"], [15, 24, "str"]]],
        ["    \"string\": \"#9ECE6A\",", [[4, 12, "typ"], [14, 23, "str"]]],
        ["    \"number\": \"#FF9E64\",", [[4, 12, "typ"], [14, 23, "str"]]],
        ["    \"comment\": \"#949DBB\",", [[4, 13, "typ"], [15, 24, "str"]]],
        ["    \"type\": \"#7DCFFF\"", [[4, 10, "typ"], [12, 21, "str"]]],
        ["  },", []],
        ["", []],
        ["  \"radius\": 6,", [[2, 10, "typ"], [12, 13, "num"]]],
        ["  \"lineHeight\": 21,", [[2, 14, "typ"], [16, 18, "num"]]],
        ["  \"tabSize\": 4", [[2, 11, "typ"], [13, 14, "num"]]],
        ["}", []]
      ]
    }
  };

  // A short excerpt of code-1, for the smaller theme-studio window.
  FILES["studio"] = {
    lang: "Kotlin",
    lines: FILES["code-1"].lines.slice(8, 25)
  };

  root.CE_FILES = FILES;
})(window);
