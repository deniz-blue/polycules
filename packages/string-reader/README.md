# @deniz-blue/string-reader

A cursor over a string, for hand-written parsers.

```ts
const reader = new StringReader("key=value");

reader.readUntilChar("="); // "key"
reader.skipChar();
reader.peek(5); // "value"
reader.isEOF(); // false
```
