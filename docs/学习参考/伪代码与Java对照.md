# Cambridge Pseudocode and Java Support Guide

Cambridge pseudocode is the exam answer format. Java examples in this course are used to make ideas runnable and testable, not to replace pseudocode.

## Core Differences

| Idea | Cambridge-style pseudocode | Java support example |
|---|---|---|
| Assignment | `total <- total + 1` | `total = total + 1;` |
| Output | `OUTPUT total` | `System.out.println(total);` |
| Selection | `IF mark >= 50 THEN ... ENDIF` | `if (mark >= 50) { ... }` |
| Count loop | `FOR i <- 1 TO 10 ... NEXT i` | `for (int i = 1; i <= 10; i++) { ... }` |
| Condition loop | `WHILE found = FALSE ... ENDWHILE` | `while (!found) { ... }` |
| Array access | For `DECLARE Names : ARRAY[1:3] OF STRING`, the first entry is `Names[1]`. With bounds `[0:2]` it is `Names[0]`. | The first entry is `names[0]`. Check the declared pseudocode lower bound before converting an index. |

## Exam Rule

In Paper 2, write algorithms clearly using Cambridge pseudocode. Java punctuation is not part of the required answer format.

## Conversion Routine

1. Write the algorithm in English.
2. Convert English into Cambridge pseudocode.
3. Only then implement a Java version for testing.
4. Compare the trace table from the pseudocode with the Java output.
