# Verified authority coverage

The directory contains four channel entries. Greater Chennai Corporation and Chennai Metrowater use service-specific rules. The Tamil Nadu CM Helpline provides the verified state route. Melur Municipality matches reviewed Tamil and English aliases, including the colloquial corporation label. The affected district and a positive municipal maintenance selection must agree before a departmental handoff. A conflict or expired record withholds the specialist contact. Out-of-state complaints do not receive a Tamil Nadu route. See the [directory](../src/lib/directory.json) and [source review](government-petition-research.md).

Town and village panchayats, unions, Collectorates, taluk offices, power distribution, highways and welfare departments require specific jurisdiction and asset or service evidence. The local release does not provide statewide postal coverage for them. Residents can supply a designation, clarify ownership or use the state channel when applicable. The Melur contact page is an office directory link. It does not establish that an online filing was accepted.

## Refresh procedure

1. Use the [municipal email directory](https://www.tnurbantree.tn.gov.in/municipal-e-mail-ids/) and [historical municipal address list](https://www.tnurbantree.tn.gov.in/wp-content/uploads/2019/08/All-ULBs-with-Address.pdf) as leads. Verify jurisdiction, category and address against current municipal pages.
2. Prepare a JSON array with reviewed entries in the checked-in schema. Use office contacts and bilingual names, with explicit verification and review dates. Never extend review dates solely on successful HTTP responses.
3. Run `python scripts/directory_review.py --reviewed proposed.json --output candidate.json`. Review the diff against the checked-in directory. Run the standalone validator, routing regression cases and browser acceptance before merging.
4. Runtime lookup is static. Direct research retrieval varied by source. Browser CORS availability and source uptime are unverified. Bundled data avoids transmitting the citizen's location or complaint to directory services.
