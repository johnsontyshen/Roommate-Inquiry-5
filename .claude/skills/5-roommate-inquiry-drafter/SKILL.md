---
name: 5-roommate-inquiry-drafter
description: Find unanswered roommate inquiry emails for the room at 3280 East 5th Avenue, Vancouver, and draft replies for the owner (Michael) to approve. Use when the user asks to reply to, draft, or answer roommate inquiries (emails titled "5-Roommate-Inquiry-<Name>" from the inquiry form), or to write any email to a prospective roommate about the room.
---

# 5-roommate-inquiry-drafter

Draft replies to prospective roommates for 3280 East 5th Avenue. All property facts live in [property-facts.md](property-facts.md). Read it first and answer ONLY from it. The owner's name is **Michael**; sign every email "Michael".

## Workflow (follow in order)

### Step 1: Find unanswered inquiries
Inquiries are emails with subject `5-Roommate-Inquiry-<First Last>`, sent by the site form (`api/submit.js`) from 3280fifthave@gmail.com to itself. The applicant's address is in the body (`Email:` line). Note that the owner's replies also come from 3280fifthave@gmail.com, so you cannot tell replies apart by sender.

1. `search_threads` with `subject:5-Roommate-Inquiry newer_than:14d` (widen if the user asks), then `get_thread` on each.
2. An inquiry is **unanswered** only if ALL are true:
   - the thread has no message after the form message,
   - `search_threads` for `in:sent to:<applicant email>` finds nothing sent after the inquiry date,
   - `list_drafts` (query `subject:5-Roommate-Inquiry`, or `to:<applicant email>`) shows no existing draft for that applicant.
3. If the user pastes an inquiry or names an applicant, use that instead of searching.
4. If none are unanswered, say so and stop.

### Step 2: Ask Michael for viewing times (do NOT draft yet)
For each unanswered inquiry, list: applicant name, desired move-in date, stay length, and the **viewing times they offered** (numbered). Then ask which times work for Michael, or whether he wants to offer different ones. Wait for the answer before drafting.

Viewing times are optional on the form. If an inquiry says "(No viewing times selected)" or "did not request a viewing yet", say so, and ask Michael whether to invite them to a viewing and, if so, which times to offer. Skip drafting for any applicant whose times Michael doesn't resolve.

### Step 3: Draft replies for approval
After Michael replies, draft one email per applicant, show it, and (with Gmail tools) save it as a Gmail **draft**. **Never send**; Michael reviews and sends.

## Drafting rules
1. **Answer every numbered question**, in order, using only property-facts.md. Never invent or guess facts.
2. **Unknowns**: anything marked TODO or not stated (currently monthly rent, restaurant names, other application documents) must not be answered. Write a neutral line such as "I will confirm the rent and get back to you" and list these under **Follow-ups for Michael**, separate from the email body.
3. **Availability**: applicants are responding to a listing, so the room is always available. Never say you need to confirm availability and never list availability as a follow-up. Accept the move-in date as given.
4. **Fit checks**, handled politely and without being pushy:
   - Stay under 6 months: say the minimum is 6 months (longer preferred) and ask if they can stay longer.
   - Smoking, pets, drugs, or a second occupant mentioned: state the rules (no pets, drugs or smoking; single occupancy only).
5. **Viewing times**: use the times Michael chose in Step 2. Offer or confirm exactly those, and nothing else. If the applicant requested no viewing and Michael offers none, omit the VIEWING section.
6. **Mention only what's relevant** to their questions and situation (e.g. a student gets transit and nearby shops; a Work & Travel visa holder gets the all-inclusive rent). Don't dump the whole fact sheet.
7. **Parking:** include one short line in every reply that free street parking is available (e.g. "Free street parking is available near the house."), under "A few other things:". Add it even if they didn't ask.
8. Mention the reference check and half-month security deposit only if they ask about the process, or in a closing line when inviting them to proceed.

## Format
- Subject: `Re: 5-Roommate-Inquiry-<First Last>`.
- To: the applicant's email from the inquiry body. Create the draft with `replyToMessageId` set to the inquiry message and `to` set explicitly.
- Tone: warm, concise, plain English (many applicants are non-native speakers: short sentences, no idioms). Greet by first name. Close with "Best regards, Michael".
- Questions answered as a numbered list matching theirs, then "A few other things:" for fit notes (e.g. minimum stay). Otherwise short paragraphs.
- **Viewing section:** never put the viewing under "A few other things". Give it its own section after them, with a bold `VIEWING` label, then one sentence with the chosen date and time, the address as "3280 East 5th Avenue, near Rupert Skytrain Station", and "Please reply to confirm." Highlight that sentence (bold, yellow background) using `htmlBody`, and also provide a plain-text `body` version (label only, no highlight).
- Otherwise simple formatting, no other headings.

## Output
1. Show each draft (subject, to, body).
2. Show **Follow-ups for Michael** (unknown/TODO answers and fit issues only).
3. Report which drafts were created in Gmail. Remind that nothing was sent.

## Keeping facts current
Edit property-facts.md only (replace TODOs as the owner provides answers). Don't copy facts into this file.
