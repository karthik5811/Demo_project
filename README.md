

1) Issue description

The exception report was incorrectly flagging valid transactions as exceptions when comparing authorized-user data (input file) to server transaction records. Specifically, when comparing the input column (used as i[1] / STRING_29) to transaction fields, values containing a non-digit character (for example — or other punctuation) caused the comparison logic to treat valid rows as exceptions. This resulted in many legitimate transactions appearing in the exception report.

⸻

2) Example (before vs after)

Input / authorized data (sample row):
	•	PeopleSoft ID = 12345
	•	Country = IN
	•	STRING_29 = 1234567890  (valid numeric id)

Server transaction record (matching field):
	•	STRING_29 = 1234567890

Problem (before change):
	•	If i[1] contained stray characters or an em-dash — (or whitespace), the comparison branch executed incorrectly and the row was flagged as an exception, even though the numeric parts matched a server transaction.

Fix applied (logic change):
	•	Before performing the comparison, check that i[1].strip() (and i[2].strip() where applicable) is not empty and is numeric:

This ensures only valid numeric keys are used for the numeric comparison, preventing false exceptions when the field contains stray non-numeric characters.


3) Impact
	•	Operational: Exception report size increased with false positives — reviewers had to investigate records that were actually valid, wasting analyst time.
	•	Business: Potential delays in reconciliation and decision making because teams acted on noisy exception data.
	•	Metrics: Increased time-to-resolve exceptions; lower trust in exception-report accuracy.

⸻

4) Root cause
	•	The comparison code attempted to match STRING_29 (and similar fields) against input values without validating the input content type.
	•	Input values sometimes included non-digit characters or stray punctuation/whitespace (e.g., —) which caused the strict equality comparison to fail or to fall into the exception collection branch.
	•	Lack of input validation (isnumeric check) caused valid transactions to be misclassified as exceptions.

⸻

5) Fix / Enhancement implemented

Immediate code fix
	•	Added pre-checks to ensure the comparison key is non-empty and numeric before using it to filter transaction records:
	•	if i[1].strip() != '' and i[1].strip().isnumeric():
	•	(Similarly for i[2] or other comparison columns.)
	•	This prevents comparisons using malformed keys and removes false positives from the exception report.

Result
	•	Exception report now contains only true mismatches; false positives caused by non-numeric tokens are eliminated.
