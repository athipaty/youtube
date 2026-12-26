# What the results say

Read this before writing a new story, and update it when new results arrive.

## 24 December 2026, 11:05 UTC (early: views only, no retention yet)

| Short | Published | Views | Kind of story |
|---|---|---|---|
| 20 baht a day | 22 Dec | 1,487 | People, kindness |
| Lunch on the door for 47 days | 22 Dec | 1,155 | People, mystery |
| Child choking | 24 Dec | 774 | Child in danger, what to do |
| Loan 10,000 | 23 Dec | 357 | Money warning |
| Scam call | 23 Dec | 217 | Money warning |
| Resignation | 24 Dec | 0 | Just published |

Working guesses, not proven (six videos, different ages):
- Stories about people do better than money warnings. The choking story passed both money stories despite being newer.
- Titles that name a person or an unanswered question do better than titles about sums of money.

Not known yet: where people leave, and whether the length matters (all are 2:14 to 2:33).

## To try in the next stories
- Lead with a person the viewer cares about (child, parent, friend) and what they could lose. Put the knowledge inside the story.
- Title: person or danger first, then the open question or the action. Avoid leading with a sum of money.
- Change one big thing at a time, so the results can be compared.
- Do not make two money warnings in a row.

The older CSS and JavaScript lessons on the channel have a different audience and format. Do not use their retention to judge Shorts.

## Tests in progress
- **gran** (medicine, 2:19): first story written from these lessons. It opens on a loved person and an open question, and the title has no number. Compare it with the choking story after the same number of hours.
- **pond** (little brother in the pond, 2:19): a child in danger again, like the choking story, but it opens on a choice that looks wrong (the sister does not jump in) and the title asks why. Compare it with the choking and medicine stories after the same number of hours.
- **dad** (father asks the same question, 2:11): goes back to the kind of story that did best (20 baht, lunch on the door): people, kindness and a mystery, with the health knowledge in the second half. No danger and no hotline. Compare it with **pond** to see whether mystery or danger brings more views.
- **lamp** (mother waits with the light on, 2:05): family and mystery like **dad**, tied to the New Year drive home. Seasonal, so post it by 29 December. Compare it with **dad** to see whether the season helps.
- Covers: until 25 December the app sent the cover before YouTube had processed the video, so earlier Shorts may have shown a random frame. Keep that in mind when comparing views.
- **tea** (stall owner refuses to sell iced tea, 2:04): opens on an odd refusal instead of danger, the answer comes past the middle, and the subject is something viewers drink every day. Compare how many stay past 0:50 with **dad**, where the answer comes at about 0:48.
- **gas** (grumpy neighbour shouts not to turn on the light, 2:12): danger and mystery together, with a second surprise at about 1:05 (the firefighter he once saved). Compare how many are still watching at 1:05 with **tea** and **pond**.
- **horn** (a horn sounds from a locked school van, 2:05): opens on a sound nobody can explain, in daylight colours. Nobody dies and the game itself is the lesson.
- Covers must not look alike. The first twelve all had rays, a big face on the left, an object in a red ring and tilted white and yellow letters; the owner said they look the same. From **horn** on, each cover is one close-up scene from its own story, with its own colours, layout and lettering. Before publishing, put the new cover beside the last six and change it if it could be mistaken for one of them.
- **salt** (what salt does to the kidneys, 4:53): the first documentary: realistic 3D pictures, a calm male narrator (Charon), no characters, no introduction and no closing. The owner asked for facts only, in detail, at any length. Over 3 minutes it is a normal video and not a Short, so compare average view duration, not swipes. See `film/README.md`.
- **saltshort** (1:18): the owner found the 4:53 documentary too long and asked for only the important points. Default for explainers from now on: about 10 scenes and under 90 seconds, one idea per scene.
- **kidney** (a man's kidney tells its own story, 1:45): the same facts as **saltshort**, which the owner found clear but not absorbing. Told in the first person by the organ, with feelings, a daughter, and no list of tips. For explainers, find who in the subject can tell the story. The owner is happy with cartoons for stories; keep realistic 3D for pure explanations. Compare how many stay to the end with **saltshort** if both are posted.
- Spaces in the script become pauses in the voice. Put one only where a Thai speaker would breathe: never between a noun and its owner (ไตของพี่สมาน), a subject and ก็/จึง, or คิดว่า and what follows. Read every caption break too, so that a compound such as เครื่องวัดความดัน is never split.
- Every video in `list.json` gets a `product: { id, name }`. The owner wants it chosen for them, with nothing to pick or paste. The app makes the affiliate link from the owner's Shopee Affiliate ID and a Shopee search for `name`, so write the name as a Thai shopper would type it. Choose something the story truly makes useful, and never anything that could harm the viewer, such as potassium salt in a kidney story or a pill organiser in **gran**, which says to keep medicine in its own packet. Videos not made here get theirs from the words in `suggest()` in `src/Product.jsx`; add a line there when a new subject comes up.
- **grandpa** (a grandfather will not bathe, 1:55): a detective story told by a child, funny first and serious in the middle. The odd behaviour is the hook, three clues lead to the answer at about 0:50, and the safety advice is what the family does, not a list. Compare how many are still watching at 0:50 with **tea** and **dad**.
- A number typed with spaces (มา 5 วัน) can be split across captions. Type it without spaces (มา5วัน): the voice is the same and the caption puts the spaces back.
- **tent** (a dog saves a family from a charcoal stove in their tent, 2:07): told by the dog. The hook is a sound that stops (the father's snoring), and the fact arrives through the story: even a dog's nose cannot smell the gas. It ends on the snoring coming back. Seasonal, so post it by early January. Compare it with **gas** (danger at night) and **kidney** (an unusual narrator).
- Before rendering, draw the whole story once without sound and look for errors. One bad frame stops the video maker without a message.
- The word ก๊าซพิษ sounded odd in the voice. Write แก๊สพิษ, as people say it, and give the line room: one fact per sentence.
