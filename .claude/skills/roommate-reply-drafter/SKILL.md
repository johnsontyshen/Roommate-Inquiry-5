---
name: roommate-reply-drafter
description: Draft email replies to roommate inquiries for the room at 3280 East 5th Avenue, Vancouver. Use when the user asks to reply to, draft, or answer a roommate inquiry (e.g. a "5-Roommate-Inquiry-<Name>" email from the inquiry form), or to write any email to a prospective roommate about the room.
---

# Roommate reply drafter

Draft a reply to a prospective roommate for 3280 East 5th Avenue. All property facts live in [property-facts.md](property-facts.md). Read it first and answer ONLY from it.

## Inputs
The inquiry usually arrives as an email with subject `5-Roommate-Inquiry-<First Last>`, sent by the site form (`api/submit.js`) from 3280fifthave@gmail.com, with the applicant's address in Reply-To. Its body has: applicant info (name, email, move-in date, length of stay, school, work, Work & Travel visa), numbered QUESTIONS, and viewing times (selected slots or custom windows).

- If the user names an applicant or says "latest inquiry", find it with the Gmail tools (`search_threads`, query `subject:5-Roommate-Inquiry`), then `get_thread`.
- If the user pastes the inquiry text, use that.
- If neither, ask for the inquiry.

## Drafting rules
1. **Answer every numbered question**, in order, using only property-facts.md. Never invent or guess facts.
2. **Unknowns**: anything marked TODO or not stated (currently monthly rent, move-in availability, restaurant names, other application documents) must not be answered. Write a neutral line such as "I'll confirm the rent and get back to you" and list these in a **Follow-ups for owner** note, separate from the email body, so the owner can fill them in.
3. **Fit checks**, handled politely and without being pushy:
   - Length of stay under 6 months: say the minimum is 6 months (longer preferred).
   - Smoking, pets, drugs, or a second occupant mentioned: state the rules (no pets/drugs/smoking, single occupancy only).
   - Move-in date: don't promise availability (it's TODO); say you'll confirm.
4. **Viewing times**: confirm that you received their preferred times and say you'll confirm one shortly. Do not commit to a specific slot unless the user says which.
5. **Mention only what's relevant** to their questions and situation (e.g. a student gets transit and nearby shops; a Work & Travel visa holder gets the all-inclusive rent). Don't dump the whole fact sheet.
6. Mention the reference check and half-month security deposit only if they ask about the process, or in a closing line when inviting them to proceed.

## Format
- Subject: `Re: 5-Roommate-Inquiry-<First Last>` (or keep the thread's subject).
- To: the applicant's email (Reply-To address).
- Tone: warm, concise, plain English (many applicants are non-native speakers: short sentences, no idioms). Greet by first name. Sign off with a simple closing; leave the owner's name as `[Your name]` unless known.
- Questions answered as a numbered list matching theirs; otherwise short paragraphs.
- Plain text, no headings or heavy formatting.

## Output
1. Show the draft (subject, to, body) in the reply.
2. Show **Follow-ups for owner** (unknowns/TODOs hit, and any fit issues).
3. If Gmail tools are available, create it as a **draft** with `create_draft` (reply in the original thread when possible). **Never send** the email; the owner reviews and sends. If the draft contains `[Your name]` or unresolved placeholders, say so.

## Keeping facts current
Edit property-facts.md only (replace TODOs as the owner provides answers). Don't copy facts into this file.
