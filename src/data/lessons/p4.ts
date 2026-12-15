import type { LessonCourse } from "./types";

export const lessons: LessonCourse = {
  "courseId": "p4",
  "chapters": [
    {
      "id": "c1",
      "title": "The eval loop and error analysis",
      "summary": "Replace vibe checks with a loop that starts by reading real traces and turning what you find into a failure taxonomy.",
      "topics": [
        0,
        1
      ],
      "outcomes": [
        "Explain the analyze, measure, improve loop and why analysis comes first",
        "Run error analysis on about 100 traces with pass/fail labels and specific notes",
        "Group failure notes into a small, countable taxonomy and decide what to fix and what to measure"
      ],
      "steps": [
        {
          "kind": "lesson",
          "title": "Why vibes fail: the eval-driven loop",
          "minutes": 6,
          "body": [
            {
              "p": "You change a prompt. You try it on five documents. They look better, so you ship. Two days later a user reports that totals on scanned invoices are now wrong. This is the vibes loop: change something, eyeball a few examples, hope. It fails for three reasons. LLM outputs vary from run to run. Your five favourite examples are never the ones that break. And a fix for one failure often causes another failure you never look at."
            },
            {
              "p": "An **eval** is any repeatable way to measure whether your system's outputs are good. Evals turn “I think it's better” into “the pass rate on our 120 test documents went from 81% to 90%, and no failure category got worse”. That sentence is a decision backed by data."
            },
            {
              "h": "The loop"
            },
            {
              "ol": [
                "**Analyze.** Read real outputs and find out how the system fails.",
                "**Measure.** Turn the failures that matter into checks and run them over a fixed dataset.",
                "**Improve.** Change the prompt, the model, the retrieval or the code. Then measure again."
              ]
            },
            {
              "p": "The order matters. Many teams start at Measure: they install an eval library, pick generic metrics like “helpfulness” or “coherence”, and get a dashboard of numbers that don't match what users complain about. Analysis comes first because you can't measure failures you haven't found yet."
            },
            {
              "h": "Worked example: DocParse"
            },
            {
              "p": "DocParse, your Course 3 project, turns invoices and receipts into JSON. **Analyze:** you read 60 outputs and notice three patterns. Dates written day-first are parsed month-first. The total is sometimes taken from the subtotal line. Vendor names are often missing on phone photos of receipts. **Measure:** you write a code check for the date, a check that the total equals line items plus tax, and you label vendor names by hand. Baseline: 78% of documents pass every check. **Improve:** you add date guidance and two examples to the prompt. New result: 87%. Date failures drop from 11 to 2, and no new failure category appears. You know the change helped, and you know where to look next."
            },
            {
              "h": "Three levels of evals"
            },
            {
              "p": "Hamel Husain describes three levels that build on each other. Level one is unit-test style assertions: cheap code checks that run on every change. Level two is human and model evaluation: a domain expert labels outputs, and LLM judges calibrated on those labels scale the labelling up. Level three is A/B testing with real users, for changes big enough to justify it. You need level one in week one, level two once you have subjective criteria, and level three once you have traffic."
            },
            {
              "p": "Evals are not a separate project that comes after the product. They are how you build it. Each failure you find becomes a test case. Each test case protects you from a regression. Over time the dataset becomes the most valuable asset in the repository, more durable than any prompt or model choice."
            },
            {
              "tip": "Common mistake: starting with an eval framework or a dashboard of off-the-shelf metrics. Tools come later. Start with a spreadsheet of real outputs and your notes on what went wrong."
            },
            {
              "key": "Evals replace vibes with a loop: analyze real failures, measure them with repeatable checks, improve, and measure again."
            }
          ]
        },
        {
          "kind": "lesson",
          "title": "Error analysis: read traces and write notes",
          "minutes": 7,
          "body": [
            {
              "p": "Error analysis is the highest-return activity in AI engineering, and the most skipped. The idea is simple: read a sample of real traces and write down what went wrong. A **trace** is the full record of one request: the input, any retrieved context or tool calls, the intermediate steps, and the final output."
            },
            {
              "h": "Step by step"
            },
            {
              "ol": [
                "**Collect about 100 traces.** Use real inputs if you have them. If you don't, generate realistic synthetic inputs (chapter 2 shows how). Sample across the variety you expect: document types, sources, lengths.",
                "**Make reading fast.** A spreadsheet works. A small custom viewer that shows the document next to the JSON, with pass and fail buttons and a notes box, works better. Reading speed decides whether you review 20 traces or 200.",
                "**Mark each trace pass or fail, and write a short, specific note.** “Total wrong: used subtotal 412.00 instead of total 455.20” beats “bad output”.",
                "**Note the first failure upstream.** If OCR dropped the page with the total, the wrong total is a symptom. The root failure is OCR. Fixing the first error often fixes the ones after it.",
                "**Stop at saturation.** Keep going until new traces stop teaching you new kinds of failure. About 100 is a good first target. If the last 20 traces produced nothing new, you can stop."
              ]
            },
            {
              "p": "Writing free-form notes, without a predefined list of categories, is called **open coding**. It comes from qualitative research. Predefined categories make you blind to failures you didn't expect, and the unexpected ones are usually the most important."
            },
            {
              "code": "import pandas as pd\n\n# One row per trace: what went in, what came out, your verdict and note\ndf = pd.read_csv(\"docparse_traces_labeled.csv\")\n# columns: trace_id, doc_type, output_json, label (\"pass\"/\"fail\"), note\n\nprint(df[\"label\"].value_counts(normalize=True))\nprint(df[df[\"label\"] == \"fail\"][[\"trace_id\", \"doc_type\", \"note\"]].head(20))",
              "lang": "python"
            },
            {
              "h": "Who should do it"
            },
            {
              "p": "The person who knows what “good” means in the domain. For DocParse, that is someone who knows invoices: which number is the real total, and how a credit note differs from an invoice. Hamel Husain calls this person the benevolent dictator: one domain expert whose judgment defines quality, instead of a committee that argues over every label. If you are building alone, that person is you."
            },
            {
              "h": "Why you can't hand this to an LLM"
            },
            {
              "p": "An LLM can help later, for example to suggest groupings of your notes. It can't do the first read for you. It doesn't know your users. It shares many blind spots with the model you are testing. And it will happily invent plausible failure categories that don't match what is actually happening. Reading traces is also how you build intuition about your own product, and engineers with that intuition ship better fixes."
            },
            {
              "p": "Budget an hour or two for 100 traces. The time pays back fast. You will often find bugs that are not LLM problems at all, such as a PDF parser that drops the second page or a prompt template that truncates long documents."
            },
            {
              "tip": "Don't label with a 1–5 score. Ask “would I accept this output?” and answer pass or fail. A score lets you avoid deciding. A binary label forces you to say what is wrong."
            },
            {
              "key": "Read about 100 real traces, mark each pass or fail, and write a specific note on the first thing that went wrong."
            }
          ]
        },
        {
          "kind": "lesson",
          "title": "From notes to a failure taxonomy",
          "minutes": 6,
          "body": [
            {
              "p": "After open coding you have a hundred rows of notes. Now you group them. Look for notes that describe the same underlying failure and give each group a name. This step is called **axial coding**. The result is a **failure taxonomy**: a short list of named failure categories, each with a count."
            },
            {
              "h": "Worked example"
            },
            {
              "p": "Say 35 of your 100 DocParse traces failed. Grouping the notes gives:"
            },
            {
              "ul": [
                "Date misparsed (day and month swapped, two-digit years): 11",
                "Wrong total (subtotal or tax amount taken as the total): 8",
                "Field missing on phone photos: 7",
                "Hallucinated value (not present anywhere in the document): 4",
                "Schema error (invalid JSON, text where a number belongs): 2",
                "Other: 3"
              ]
            },
            {
              "p": "Now cut the counts by metadata. A pivot table of category against document type shows that six of the seven missing fields come from phone photos. That points at image quality and OCR, not at the prompt. Counting turns a pile of anecdotes into a priority list."
            },
            {
              "h": "Rules for a good taxonomy"
            },
            {
              "ul": [
                "Name what failed, specifically enough to act on. “Wrong total” is useful. “Accuracy issues” is not.",
                "Aim for 3 to 8 categories. Fewer is too coarse to act on. More usually means you split one problem several ways.",
                "Give each failing trace one primary category, the first failure upstream.",
                "Keep “Other” small. If it holds more than a few traces, there is a category hiding in it.",
                "Write a one-sentence definition for each category, with one pass example and one fail example. These definitions become the spec for your code checks and LLM judges later."
              ]
            },
            {
              "h": "Decide what to do with each category"
            },
            {
              "p": "Not every category needs a permanent evaluator. Ask two questions. First, is it a quick fix? If the prompt never said how dates are written in your documents, fix the prompt. Second, will it recur, and can you check it cheaply? Schema errors and wrong totals can be checked with code on every change, forever. Hallucinated values need a grounding check against the document text. Subjective failures, such as whether a line-item description is faithful, need human labels and perhaps an LLM judge."
            },
            {
              "p": "Prioritize by frequency times impact. A wrong total on an invoice can cost money. A missing vendor phone number is an annoyance. Fix the expensive failures first, even if they are a little rarer."
            },
            {
              "h": "Do it again"
            },
            {
              "p": "Error analysis is not a one-off. Repeat it after every major change: a new model, a new prompt, a new document source. Failure modes shift. A fix for dates can expose a new problem with currencies. Your taxonomy is a living document."
            },
            {
              "tip": "Common mistake: asking an LLM to build the taxonomy from scratch. Use it, if at all, to suggest groupings of your own notes. Then check every assignment yourself."
            },
            {
              "key": "Group your notes into a small, specific failure taxonomy, count each category, and let the counts decide what to fix and what to measure."
            }
          ]
        },
        {
          "kind": "read",
          "title": "AI Evals: Everything You Need to Know (evals FAQ)",
          "url": "https://hamel.dev/blog/posts/evals-faq/",
          "source": "Hamel Husain & Shreya Shankar",
          "minutes": 90,
          "res": 1,
          "why": "Sprint pick, and the reference you will keep returning to all course. Read the answers on error analysis, binary labels versus 1–5 scales, how many traces to review, building a custom annotation tool, and why generic off-the-shelf metrics mislead. Skim the rest now and come back to it as questions arise in later chapters."
        },
        {
          "kind": "read",
          "title": "Your AI Product Needs Evals",
          "url": "https://hamel.dev/blog/posts/evals/",
          "source": "Hamel Husain",
          "minutes": 60,
          "res": 0,
          "why": "The classic case study behind this chapter. Read it all, focusing on the three levels of evals and how the team found failures by looking at data. Specific tool names in the post are dated; the process is not."
        },
        {
          "kind": "video",
          "title": "Error Analysis: The Highest ROI Technique In AI Engineering",
          "youtubeId": "e2i6JbU2R-s",
          "channel": "Hamel Husain",
          "minutes": 12,
          "why": "Watch error analysis done end to end: reading traces, writing notes, and grouping them into categories. Notice how specific the notes are."
        },
        {
          "kind": "video",
          "title": "AI Eval Concepts Explained in 15 Minutes",
          "youtubeId": "3rlYBCDK0K4",
          "channel": "Hamel Husain",
          "minutes": 15,
          "why": "A fast overview of the vocabulary you will use for the rest of the course. Use it to connect error analysis to the checks, judges and CI gates that come later."
        },
        {
          "kind": "practice",
          "ex": 4,
          "title": "Error analysis on your Course 3 project",
          "brief": "Sprint pick. Run DocParse on 50 real or synthetic inputs, label every output pass or fail with a one-line reason, then group the failures into 3 to 6 categories and count them.",
          "steps": [
            "Collect 50 inputs: real documents if you have them, otherwise synthetic ones that vary document type, image quality and locale. Run DocParse on all of them and save input, output and any intermediate steps per trace.",
            "Put the traces in a spreadsheet or a small viewer with the document next to the JSON. Add columns for label (pass/fail) and note.",
            "Label all 50. For each fail, write one specific sentence naming the first thing that went wrong, with the wrong and right values where possible.",
            "Group the fail notes into 3 to 6 named categories. Write a one-sentence definition for each, plus a pass example and a fail example.",
            "Count each category and cut the counts by one metadata column, such as document type. Write down the top two categories and whether each looks like a quick fix or needs a permanent check."
          ],
          "check": [
            {
              "q": "One trace has two problems: OCR skipped the second page, and the total in the JSON is wrong because the total was on that page. How should you record it?",
              "options": [
                "As a wrong-total failure, since that is the error users see",
                "As an OCR failure, since that is the first thing that broke",
                "As two separate failures, counted once in each category",
                "As “Other”, since it spans two of your existing categories"
              ],
              "answer": 1,
              "explain": "Record the first failure upstream: fixing the OCR step likely fixes the total too. The wrong total is a symptom of the missing page. Counting the symptom would send you to fix the prompt when the real fix is in OCR. Double-counting inflates the totals and blurs priorities."
            },
            {
              "q": "After grouping, your “Other” category holds 9 of your 20 failures. What does that tell you?",
              "options": [
                "Your system's failures are mostly unique, so grouping has reached its limit",
                "You need a larger sample of failures before categories become useful",
                "There are probably real categories in Other that you haven't named yet"
              ],
              "answer": 2,
              "explain": "A large Other bucket means the taxonomy is incomplete, often by one or two categories. Reread those notes and look for shared causes. A good taxonomy leaves only a few genuine one-offs in Other."
            },
            {
              "q": "Your top category is “date misparsed”, and you see the prompt never says that most of your documents write dates day-first. What is the sensible next step?",
              "options": [
                "Build an LLM judge for date quality before touching the prompt",
                "State the day-first rule in the prompt, rerun, and add a code check",
                "Collect 500 more traces to confirm the pattern before changing anything",
                "Switch to a larger model, since date handling is a reasoning problem"
              ],
              "answer": 1,
              "explain": "This is a quick fix: the model was never told the convention. Fix it, measure again, and keep a cheap code check so the problem can't silently return; the failure is objective and easy to test. A judge is overkill for something code can check, more traces won't change the obvious fix, and a bigger model doesn't supply missing instructions."
            }
          ]
        },
        {
          "kind": "practice",
          "ex": 0,
          "title": "Hand-label 100 DocParse outputs and build a failure taxonomy",
          "brief": "Scale your error analysis to 100 outputs, label each pass or fail with a reason, and turn the notes into a written taxonomy you can build checks from.",
          "steps": [
            "Extend your trace set to 100 outputs, adding inputs that cover gaps you noticed in the first 50 (for example more phone photos or more locales).",
            "Label all 100 as pass or fail, with a specific reason for every fail. Label in one or two sittings so your standard stays consistent.",
            "When you finish, re-read the first 20 labels and correct any that no longer match the standard you ended with.",
            "Build the taxonomy: category name, one-sentence definition, a pass example, a fail example, and a count. Keep it in the repository next to the data.",
            "Note which categories code could check, which need a judge, and which are quick fixes. You will use this list in chapters 2 and 3."
          ],
          "check": [
            {
              "q": "By trace 70 you notice you have become stricter about partial vendor addresses than you were at trace 10. What should you do?",
              "options": [
                "Keep going, since small inconsistencies average out over 100 traces",
                "Discard the labels and start again with a detailed scoring rubric",
                "Write down the stricter rule and relabel the earlier traces with it",
                "Switch to a 1–5 scale so partial addresses can get a middle score"
              ],
              "answer": 2,
              "explain": "Your standard drifting while you label is normal; it means you are learning what good looks like. Make the rule explicit and apply it to earlier traces so the labels are consistent. Drift is a systematic shift, so it doesn't average out, and most of your existing labels are still usable. A 1–5 scale just hides the decision you need to make."
            },
            {
              "q": "Which note is most useful for building a check later?",
              "options": [
                "“Invoice date is wrong here, and this is the third time I've seen it”",
                "“Output quality is poor on this one, especially in the date section”",
                "“invoice_date 2025-04-03, document says 4 March 2025 (day first)”",
                "“Model seems confused by the layout and may have misread the header”"
              ],
              "answer": 2,
              "explain": "The specific note names the field, the wrong value, the right value and the cause, a day-first date read as month-first. That is enough to write a date-format check or a test case. Vague notes don't tell you what to measure."
            }
          ]
        }
      ],
      "quiz": [
        {
          "q": "A teammate wants to start the eval effort by adding a library's built-in “helpfulness” and “coherence” scores to a dashboard. What is the strongest argument for doing something else first?",
          "options": [
            "Those libraries call a model for each score, so they are too slow to run on every change",
            "Generic scores may miss your real failures; reading traces shows what is worth measuring",
            "Dashboards are more useful after an A/B test has shown which version users prefer",
            "Built-in metrics are tuned for one model provider, so scores won't transfer to yours"
          ],
          "answer": 1,
          "explain": "Analysis comes before measurement. Generic metrics measure qualities you haven't shown matter, and often don't track the failures your users actually hit, so you get numbers without direction. Error analysis on real traces tells you which failures to measure. Speed and provider support are not the core problem."
        },
        {
          "q": "You read 40 traces of a support bot and each note says “bad answer”. What is wrong with this error analysis?",
          "options": [
            "Nothing yet; an LLM can refine the labels into categories later",
            "The sample is too small; 40 traces can't reveal any patterns",
            "The notes are too vague to group into categories or build checks",
            "The method is wrong; support bots need A/B tests, not trace reading"
          ],
          "answer": 2,
          "explain": "Open coding only works if the notes say what went wrong, such as “quoted the old refund policy”. “Bad answer” can't be grouped or measured. 40 traces is a fine start, and an LLM can't recover information that was never written down."
        },
        {
          "q": "In a RAG system, a trace shows the retriever returned the wrong policy page and the answer quoted it. Which failure do you record as primary?",
          "options": [
            "Retrieval, because it is the first step that failed",
            "Generation, because its answer is what the user sees",
            "Both, because each step contributed to the error",
            "Neither, because the model used its context correctly"
          ],
          "answer": 0,
          "explain": "Record the first failure upstream. The generation step behaved reasonably given bad context; fixing retrieval is what removes the error. Counting the symptom points you at the wrong fix, and a wrong page is still a failure even if the model used it faithfully."
        },
        {
          "q": "Your taxonomy has 14 categories for 30 failures, most with one or two traces each. What is the likely problem?",
          "options": [
            "The sample is too small; label more traces before making any categories",
            "The categories are too fine-grained; several probably share one cause",
            "There is no problem; narrow categories each map to one precise fix",
            "The failures are too varied; a single overall quality score would fit better"
          ],
          "answer": 1,
          "explain": "Categories with one or two members each usually split a single cause several ways. Merge them until you have a handful of countable groups. A single score would throw away the information you need to act."
        },
        {
          "q": "Who should label traces for a contract-review assistant used by lawyers?",
          "options": [
            "A crowd of trained annotators, who can produce many labels quickly",
            "The engineer who wrote the prompt, who knows the system best",
            "An LLM judge, which applies the same standard to every trace",
            "A practising lawyer, who can make the final call on quality"
          ],
          "answer": 3,
          "explain": "Labels define quality, so they must come from someone with domain judgment: the benevolent dictator, here a lawyer who knows what a correct review looks like. Annotators without legal expertise and the prompt author can miss real legal errors, and an LLM judge has to be calibrated against expert labels, not the other way round."
        },
        {
          "q": "When can you reasonably stop reviewing traces in a round of error analysis?",
          "options": [
            "When recent traces stop revealing new kinds of failure",
            "When you have found the most serious failure category",
            "When you have reviewed a full week of production traffic",
            "When the pass rate in your sample reaches about 90%"
          ],
          "answer": 0,
          "explain": "Stop at saturation: when new traces stop teaching you new failure types. About 100 is a good first target. Stopping at one category misses the rest, however serious it is; a fixed time window may be far too much or too little; a pass rate says nothing about whether you've seen all failure types."
        }
      ]
    },
    {
      "id": "c2",
      "title": "Golden datasets and code-based checks",
      "summary": "Build a trusted test set from real data, synthetic data and edge cases, and check everything objective with cheap deterministic code.",
      "topics": [
        2,
        3
      ],
      "outcomes": [
        "Build and version a golden dataset with references and tags",
        "Generate synthetic inputs along chosen dimensions without losing realism",
        "Write code-based checks (schema, formats, invariants, grounding, execution) and prove each one catches a known failure"
      ],
      "steps": [
        {
          "kind": "lesson",
          "title": "What goes into a golden dataset",
          "minutes": 6,
          "body": [
            {
              "p": "A **golden dataset** is the fixed set of inputs, with trusted expectations, that you run every version of your system against. It is “golden” because you trust it: someone who knows the domain has checked every case. Without a fixed dataset, every comparison is apples to oranges."
            },
            {
              "h": "What a case contains"
            },
            {
              "ul": [
                "**The input:** the document, query or conversation, exactly as the system receives it.",
                "**The reference:** the expected output, or the facts a correct output must contain. For DocParse, the correct value of each field.",
                "**Tags:** source, document type, difficulty, and the failure category the case came from. Tags let you report results per slice.",
                "**A note:** why the case exists. “Added after UK dates were misparsed” tells future you not to delete it."
              ]
            },
            {
              "code": "{\"id\": \"inv-0042\", \"input\": \"docs/inv-0042.pdf\",\n \"reference\": {\"invoice_number\": \"A-1189\", \"invoice_date\": \"2025-04-03\",\n               \"total\": 455.20, \"currency\": \"GBP\"},\n \"tags\": {\"doc_type\": \"invoice\", \"quality\": \"scan\", \"locale\": \"en-GB\",\n          \"origin\": \"error-analysis:date-misparsed\"},\n \"note\": \"Day-first date; model used to swap day and month\"}",
              "lang": "json"
            },
            {
              "h": "Where cases come from"
            },
            {
              "ol": [
                "**Real data first.** Sample production inputs, or real documents from friendly users. Remove personal data you don't need.",
                "**Every failure from error analysis.** Each failing trace you labeled becomes a case, with its correct reference.",
                "**Synthetic data** to fill gaps where real data is thin (next lesson).",
                "**Hand-written edge cases** for situations that are rare but important."
              ]
            },
            {
              "h": "How big"
            },
            {
              "p": "Start small and grow. Anthropic's guide to agent evals suggests 20 to 50 tasks drawn from real failures as a strong start, rather than waiting until you have hundreds. Grow towards 100 to 200 or more as the system matures. The right size depends on how small a difference you need to detect, which chapter 5 makes precise. Make sure failures are well represented: a dataset where everything already passes can't tell you whether a change helped."
            },
            {
              "h": "Keep it honest"
            },
            {
              "ul": [
                "Version the dataset, in git or in a dataset tool, so every result names the dataset version it ran on.",
                "Hold out a split. If you tune prompts while staring at the same cases you report on, the score stops meaning anything.",
                "Add cases freely, delete rarely. When a reference turns out to be wrong, fix it and record the change.",
                "Report edge-case slices separately, so a 20-case slice of phone photos can't hide inside a 200-case average."
              ]
            },
            {
              "tip": "Common mistake: building the dataset only from cases that pass today, or only from cases you imagined. It must contain the failures you actually observed."
            },
            {
              "key": "A golden dataset is a versioned set of real, reviewed cases with references and tags, and every failure you find becomes a new case."
            }
          ]
        },
        {
          "kind": "lesson",
          "title": "Synthetic data along dimensions",
          "minutes": 6,
          "body": [
            {
              "p": "Before launch you have little real data, and even after launch real data rarely covers rare cases. So you generate inputs with an LLM. The naive prompt, “generate 50 invoices”, gives you 50 tidy, near-identical invoices that your system handles fine. The fix is to decide in advance how inputs should vary."
            },
            {
              "h": "Choose dimensions"
            },
            {
              "p": "A **dimension** is an axis along which inputs vary in a way that could change behaviour. For DocParse:"
            },
            {
              "ul": [
                "Document type: invoice, receipt, credit note, utility bill",
                "Quality: clean digital PDF, scan, phone photo",
                "Locale: US dates, UK dates, German number format such as 1.234,56",
                "Complexity: single page, multi-page, many line items, mixed currencies"
              ]
            },
            {
              "p": "Pick dimensions from your error analysis. If phone photos and day-first dates caused failures, those must be dimensions."
            },
            {
              "h": "Generate in two steps"
            },
            {
              "p": "Step one: create **tuples**, one value per dimension, such as credit note, phone photo, German format, many line items. Enumerate combinations, or have an LLM propose them, then pick the set you want, deliberately including combinations you expect to be hard. Step two: for each tuple, generate one realistic input. Splitting the steps gives you control over coverage and stops the model from repeating itself."
            },
            {
              "code": "import itertools, random\n\ndims = {\n    \"doc_type\": [\"invoice\", \"receipt\", \"credit note\"],\n    \"quality\": [\"digital\", \"scan\", \"phone photo\"],\n    \"locale\": [\"en-US\", \"en-GB\", \"de-DE\"],\n    \"complexity\": [\"1 page\", \"multi-page\", \"30+ line items\"],\n}\ntuples = list(itertools.product(*dims.values()))\nrandom.seed(0)\npicked = random.sample(tuples, 40)  # then hand-add the hard combos you care about\n\n# For each tuple: ask an LLM for structured invoice content (vendor, items,\n# tax, total) matching it, then render a PDF or image from that content.",
              "lang": "python"
            },
            {
              "p": "For document tasks there is a bonus. Generate the content as structured data first, then render the document from it. You now know the correct value of every field, because you created it. The reference comes for free, and it doesn't depend on any model getting the extraction right."
            },
            {
              "h": "Check the synthetic data"
            },
            {
              "ul": [
                "Read a sample. Synthetic data tends to be too clean, too consistent and too well formatted.",
                "Compare it with real data. Are the vendors, layouts and amounts plausible?",
                "Use synthetic data to fill gaps, not to replace real data. When real traffic arrives, re-check that your synthetic slices still look like it."
              ]
            },
            {
              "h": "Edge cases"
            },
            {
              "p": "Some cases are worth writing by hand: an empty document, something that isn't an invoice at all, two invoices in one PDF, a handwritten total, a document in an unexpected language, or text inside the document that tries to instruct the model. For each one, decide the correct behaviour in advance: return nulls, flag for review, or refuse. An edge case without a defined expected behaviour can't be graded."
            },
            {
              "tip": "Common mistake: using the same model to generate the inputs, generate the expected outputs, and run the product. Shared blind spots make the test easy. Where you can, derive the expected output from how you built the input."
            },
            {
              "key": "Generate synthetic inputs from explicit dimension tuples, in two steps, and use them to fill gaps in real data, never to replace it."
            }
          ]
        },
        {
          "kind": "lesson",
          "title": "Code-based checks",
          "minutes": 7,
          "body": [
            {
              "p": "A **code-based check**, or assertion, is deterministic code that returns pass or fail. It is fast, free to run and gives the same answer every time. Use code checks for everything that can be checked objectively, and reach for an LLM judge only when code can't do the job."
            },
            {
              "h": "Kinds of checks"
            },
            {
              "ul": [
                "**Schema:** is the output valid JSON that matches your schema? Pydantic does this in one line.",
                "**Exact match after normalization:** does the field equal the reference once you normalize case, whitespace and date format?",
                "**Numeric tolerance:** is the total within one cent of the reference?",
                "**Regex and format:** is the currency a three-letter code? Is there no stray markdown around the JSON?",
                "**Invariants:** do line items plus tax equal the total? Is the invoice date not in the future?",
                "**Grounding:** does the source text DocParse returns for each field actually appear in the document? This catches hallucinated values.",
                "**Execution:** for generated code or SQL, run it and compare results. For agents, inspect the final state, such as whether the database row exists."
              ]
            },
            {
              "code": "from datetime import date\nimport re\nfrom pydantic import BaseModel, ValidationError\n\nclass Invoice(BaseModel):\n    invoice_number: str\n    invoice_date: date\n    currency: str\n    subtotal: float\n    tax: float\n    total: float\n    sources: dict[str, str]  # field name -> quoted source text\n\ndef check_schema(raw: str) -> bool:\n    try:\n        Invoice.model_validate_json(raw)\n        return True\n    except ValidationError:\n        return False\n\ndef check_currency(inv: Invoice) -> bool:\n    return re.fullmatch(r\"[A-Z]{3}\", inv.currency) is not None\n\ndef check_total_adds_up(inv: Invoice) -> bool:\n    return abs(inv.subtotal + inv.tax - inv.total) <= 0.01\n\ndef check_grounded(inv: Invoice, doc_text: str) -> bool:\n    norm = lambda s: \" \".join(s.split()).lower()\n    return all(norm(src) in norm(doc_text) for src in inv.sources.values())",
              "lang": "python"
            },
            {
              "h": "Report at two levels"
            },
            {
              "p": "Report field accuracy and document pass rate. “94% of fields are correct” sounds great, but it can hide that 30% of documents contain at least one error, and a user who gets one wrong field may stop trusting the whole output. A per-field breakdown then shows where to work."
            },
            {
              "h": "Tie each check to the taxonomy"
            },
            {
              "p": "Every check should target a named failure category from your error analysis. Then test your tests. Run each check over the traces you already labeled. It should fail on the traces you marked as having that failure and pass on the good ones. If it disagrees with your labels, the check is wrong, or your definition is."
            },
            {
              "h": "Trade-offs"
            },
            {
              "p": "Code checks are brittle when valid outputs vary. A check that demands “Acme Corp.” fails on “ACME Corporation”. Normalize aggressively, allow several accepted references, and compare structured fields rather than free text. When valid variation is too wide for any of that, the criterion is subjective, and that is the signal to use a judge."
            },
            {
              "tip": "Common mistake: a check that has never failed. If a check passes on every case, either the failure is fixed for good or the check is broken. Prove each check fails on at least one known-bad example."
            },
            {
              "key": "Use cheap deterministic checks for everything objective (schema, formats, invariants, grounding, execution) and prove each one fails on a known-bad output."
            }
          ]
        },
        {
          "kind": "read",
          "title": "Create strong empirical evaluations",
          "url": "https://platform.claude.com/docs/en/test-and-evaluate/develop-tests",
          "source": "Anthropic docs",
          "minutes": 45,
          "res": 4,
          "why": "Sprint pick. Read the parts on defining specific, measurable success criteria, the three eval design principles (task-specific, automated, volume over quality) and the table that maps criteria to grading methods. One example grades tone on a 1–5 scale; in this course prefer binary pass/fail criteria instead."
        },
        {
          "kind": "read",
          "title": "Task-specific LLM evals that do and don't work",
          "url": "https://eugeneyan.com/writing/evals/",
          "source": "Eugene Yan",
          "minutes": 60,
          "res": 6,
          "why": "Read the sections on classification and extraction metrics (precision, recall, curves) and on factual consistency for summaries. Skim the translation and toxicity parts. Take away which generic metrics he finds unreliable and why task-specific checks beat them."
        },
        {
          "kind": "read",
          "title": "Prompt evaluations course",
          "url": "https://github.com/anthropics/courses",
          "source": "Anthropic",
          "minutes": 120,
          "res": 5,
          "why": "Optional, for depth. Open the prompt evaluations course in this repository and work through the notebooks on code-graded evals and the promptfoo lessons. Save the model-graded notebooks for chapter 3. Skip the other courses in the repo for now."
        },
        {
          "kind": "read",
          "title": "promptfoo",
          "url": "https://www.promptfoo.dev/docs/intro/",
          "source": "promptfoo",
          "minutes": 45,
          "res": 9,
          "why": "Read the intro and getting-started guide. Learn the config structure: prompts, providers, test cases and assertion types such as equals, contains, regex, is-json, custom Python or JavaScript checks, and rubric-based model grading. You will use it, or your own harness, for the CI gate in chapter 4. Skip red-teaming for now."
        },
        {
          "kind": "video",
          "title": "LLM evaluation datasets: test cases and synthetic data",
          "youtubeId": "Do6KAkutKbc",
          "channel": "Evidently AI",
          "minutes": 6,
          "why": "A short walkthrough of where eval data comes from and how to use synthetic data without fooling yourself. Compare its advice with the dimension-based approach from the lesson."
        },
        {
          "kind": "practice",
          "ex": 1,
          "title": "Write five code-based checks for the most common failures",
          "brief": "Turn the objective categories from your DocParse taxonomy into five deterministic checks, and prove each one against your labeled traces.",
          "steps": [
            "From your taxonomy, list the categories that code can check: schema errors, format errors, totals that don't add up, hallucinated values, wrong dates against a reference, and so on. Pick the five most frequent or most costly.",
            "Write each check as a small function that takes the output (and the document text or reference if needed) and returns pass or fail. Normalize before comparing.",
            "Run every check over your 100 labeled traces. Build a table: for each check, how many traces it failed, and how many of those you had labeled with that failure.",
            "Fix any check that disagrees with your labels: loosen it if it flags valid variation, tighten it if it misses known failures.",
            "Add the five checks to a script that runs over the whole golden dataset and prints document pass rate, field accuracy and per-check failure counts."
          ],
          "check": [
            {
              "q": "Your “total = subtotal + tax” check fails on 25% of documents, but you labeled only 8% as having a wrong total. What is the most likely explanation?",
              "options": [
                "The model is worse than your labels suggested, and the check found hidden errors",
                "The check is too strict, for example comparing floats exactly or ignoring discounts",
                "The gap is normal random variation, which is expected for a sample of this size",
                "The labels are wrong, since a code check is more reliable than human review"
              ],
              "answer": 1,
              "explain": "When a check and your labels disagree a lot, first suspect the check: exact float comparison, documents with discounts or shipping lines, or rounding. Fix the check until it agrees with your labeled traces. Labels can be wrong too, but you verify that case by case, not by default. Both numbers come from the same documents, so sampling doesn't explain the gap."
            },
            {
              "q": "How did you confirm that each check actually works?",
              "options": [
                "By running it on several outputs that look correct and confirming it passes",
                "By reading its code line by line and confirming the logic matches the rule",
                "By confirming it fails on traces labeled with that failure and passes good ones"
              ],
              "answer": 2,
              "explain": "A check that only ever passes proves nothing. Running it against labeled traces shows it catches the failure it targets and doesn't flag good outputs. Reading the code doesn't reveal mismatches with real data."
            }
          ]
        }
      ],
      "quiz": [
        {
          "q": "You are about to launch a receipt parser and have only 15 real receipts. What is the best way to build a starting golden set?",
          "options": [
            "Launch first, then build the whole set from real production receipts",
            "Combine the 15 with targeted synthetic receipts and hand-written edge cases",
            "Ask an LLM to generate 200 varied receipts in one detailed prompt",
            "Use a public receipt benchmark, since its labels are already verified"
          ],
          "answer": 1,
          "explain": "Combine the real data you have with controlled synthetic data, generated from dimension tuples you choose, and deliberate edge cases. One-prompt generation gives repetitive, too-clean inputs. A public benchmark doesn't reflect your users. Waiting means shipping blind."
        },
        {
          "q": "Why generate synthetic documents by first creating structured content and then rendering the document from it?",
          "options": [
            "It costs less than asking a model to write out the full document",
            "It makes the documents look closer to what real users upload",
            "It gives you the correct value of every field from the start",
            "It removes the need to collect real documents for the dataset"
          ],
          "answer": 2,
          "explain": "Building the content first gives you a trustworthy reference for free, with no model needed to extract it. It doesn't by itself make documents realistic, and you still need real data to check realism. Any cost saving is a side effect, not the reason."
        },
        {
          "q": "Your extractor reports 95% field accuracy. Users still complain constantly. What should you compute next?",
          "options": [
            "The share of documents with every field correct",
            "The average number of fields extracted per document",
            "A 1–10 helpfulness score from an LLM judge",
            "The BLEU score of outputs against references"
          ],
          "answer": 0,
          "explain": "High field accuracy can hide a low document pass rate: one wrong field per document is enough to lose trust. A helpfulness score and BLEU don't target the problem, and a count of extracted fields tells you nothing about correctness."
        },
        {
          "q": "Which failure is the best fit for a code-based check rather than an LLM judge?",
          "options": [
            "Whether a summary captures the key clauses of a contract",
            "Whether the quoted source text appears in the document",
            "Whether the tone of a reply is suitably apologetic",
            "Whether an explanation is easy for a beginner to follow"
          ],
          "answer": 1,
          "explain": "Grounding against the source text is objective and can be checked with string matching. The other three are subjective judgments that code can't make reliably."
        },
        {
          "q": "A new check has passed on all 150 cases in your golden set since you wrote it. What should you do?",
          "options": [
            "Leave it as is, since 150 passes show the system is reliable",
            "Delete it, since a check that never fails adds no information",
            "Raise its threshold until a few of the 150 cases start to fail",
            "Test it on a known-bad output, and keep it if it fails there"
          ],
          "answer": 3,
          "explain": "A check that never fails might be broken. Prove it catches a known-bad output. If it does, the failure is genuinely fixed and the check is worth keeping as a regression check against it returning. Tuning a threshold until it fails is arbitrary."
        },
        {
          "q": "Your team keeps tuning the prompt while looking at the same 80 cases that appear in the weekly quality report. What is the risk?",
          "options": [
            "The report will overstate quality, as the prompt is fitted to those cases",
            "The prompt will grow too long, as each case adds another instruction",
            "The dataset will drift from production, as tuning changes its mix of cases",
            "There is little risk, provided the 80 cases come from real user data"
          ],
          "answer": 0,
          "explain": "Tuning on the cases you report on is overfitting: scores rise on those cases without proving the system improved in general, even if the cases are real. Keep a held-out split for reporting."
        }
      ]
    },
    {
      "id": "c3",
      "title": "LLM-as-judge and pairwise comparisons",
      "summary": "Grade subjective criteria with LLM judges you have calibrated against human labels, and compare versions with order-swapped pairwise tests.",
      "topics": [
        4,
        5
      ],
      "outcomes": [
        "Write a binary, single-criterion LLM judge with a critique and examples from your own labels",
        "Calibrate a judge on held-out labels and report its true positive and true negative rates",
        "Name the known judge biases and how to control for them",
        "Run pairwise comparisons correctly and explain why 1–10 scores mislead"
      ],
      "steps": [
        {
          "kind": "lesson",
          "title": "Writing an LLM judge",
          "minutes": 7,
          "body": [
            {
              "p": "Some failures can't be checked with code. Is a contract summary missing the termination clause? Is the reply's tone right? For DocParse: does the extracted line-item description faithfully describe the item, or did the model merge two items into one? An **LLM judge** is a prompt that asks a model to grade an output against one criterion."
            },
            {
              "h": "Rules for a good judge"
            },
            {
              "ul": [
                "**One criterion per judge.** A judge that checks faithfulness, tone and completeness at once gives you one verdict and no idea which part failed.",
                "**Binary verdict.** Pass or fail, defined by the category definition from your taxonomy.",
                "**Precise definitions.** Spell out what counts as pass and what counts as fail, including the borderline cases you argued with yourself about.",
                "**Examples from your labels.** Include a few labeled passes and fails, especially borderline ones. Take them from a training split, never from the cases you will measure agreement on.",
                "**Critique before verdict.** Ask for a short explanation first, then the verdict. You can read why it decided, and it tends to decide better.",
                "**Give it what it needs.** Pass in the source document, and a reference answer if you have one. Judging against a reference is easier and more reliable than judging from scratch."
              ]
            },
            {
              "code": "import json\nimport anthropic\n\nclient = anthropic.Anthropic()\nJUDGE_MODEL = \"claude-opus-5-5\"  # pin a strong current model\n\nJUDGE_PROMPT = \"\"\"You check one thing: are the line-item descriptions faithful?\nPASS: every extracted line item matches exactly one line in the document,\nand its description keeps the meaning (abbreviations are fine).\nFAIL: an item is merged with another, split, invented, or describes a\ndifferent product than the document line.\n\n{examples}\n\n<document>{document}</document>\n<extracted_items>{items}</extracted_items>\n\nFirst write a short critique. Then give the verdict.\nReply as JSON: {{\"critique\": \"...\", \"verdict\": \"pass\" | \"fail\"}}\"\"\"\n\ndef judge(document: str, items: list[dict], examples: str) -> dict:\n    msg = client.messages.create(\n        model=JUDGE_MODEL,\n        max_tokens=4000,  # room for thinking as well as the verdict\n        messages=[{\"role\": \"user\", \"content\": JUDGE_PROMPT.format(\n            examples=examples, document=document, items=json.dumps(items))}],\n    )\n    # the reply can start with a thinking block, so pick out the text\n    return json.loads(\"\".join(b.text for b in msg.content if b.type == \"text\"))",
              "lang": "python"
            },
            {
              "p": "The critique is useful to you, too. When the judge disagrees with your label, read its critique. Often the judge is wrong. Sometimes it reveals that your definition is ambiguous, and fixing the definition fixes both your labels and the judge."
            },
            {
              "h": "Which model"
            },
            {
              "p": "Start with a strong model. A judge runs far less often than your product, so its cost is usually small next to the value of a trustworthy number. Once it is calibrated, you can try a cheaper model and keep it only if agreement holds. Where practical, use a different model family from the one being graded, to reduce self-preference."
            },
            {
              "h": "What not to do"
            },
            {
              "ul": [
                "Don't ask for a 1–10 rating of “quality” or “helpfulness”.",
                "Don't use a generic off-the-shelf judge, such as a hallucination or relevance score, without measuring its agreement with your labels.",
                "Don't judge what code can check. A model checking JSON validity is slower, costlier and less reliable than one line of Pydantic."
              ]
            },
            {
              "tip": "Common mistake: writing the judge before you have labeled data. Without labels you can't tell a good judge from a confident one."
            },
            {
              "key": "A good judge checks one well-defined criterion, returns pass or fail after a critique, and learns from examples drawn from your own labels."
            }
          ]
        },
        {
          "kind": "lesson",
          "title": "Calibrating a judge against human labels",
          "minutes": 8,
          "body": [
            {
              "p": "A judge is a classifier. Its job is to reproduce the labels your domain expert would give. Calibrating a judge means measuring how often it agrees with those human labels, improving it until agreement is good enough, and knowing the numbers when you report results."
            },
            {
              "h": "Set up the data"
            },
            {
              "ol": [
                "Label 100 to 200 outputs for the criterion, with plenty of fails. Eugene Yan suggests at least 50 to 100 failures in 200 or more samples, because catching failures is the judge's job.",
                "Split them. A small **train** split supplies few-shot examples. A **dev** split is where you iterate on the prompt. A **test** split is held out and measured only at the end.",
                "Iterate on dev until agreement is good. Then run once on test and report those numbers."
              ]
            },
            {
              "h": "Measure the right thing"
            },
            {
              "p": "Don't use raw accuracy. If 90% of outputs pass, a judge that always says “pass” is 90% accurate and useless. Measure two rates instead. The **true positive rate (TPR)**: of the outputs a human labeled pass, the share the judge also passes. The **true negative rate (TNR)**: of the outputs a human labeled fail, the share the judge also fails. You want both high, for example 90% or more. **Cohen's kappa** summarizes agreement after removing the agreement you'd get by chance, and is useful when comparing judges."
            },
            {
              "code": "def agreement(human: list[str], judge: list[str]) -> dict:\n    pairs = list(zip(human, judge))\n    passes = [j for h, j in pairs if h == \"pass\"]\n    fails = [j for h, j in pairs if h == \"fail\"]\n    return {\n        \"TPR\": sum(j == \"pass\" for j in passes) / len(passes),\n        \"TNR\": sum(j == \"fail\" for j in fails) / len(fails),\n        \"n_pass\": len(passes), \"n_fail\": len(fails),\n    }",
              "lang": "python"
            },
            {
              "h": "Worked example"
            },
            {
              "p": "Judge version 1 on dev: TPR 97%, TNR 62%. It is too lenient: it passes four in ten real failures. You read the disagreements and see it accepts merged line items when the merged text mentions both products. You tighten the fail definition and add two merged-item examples as fails. Version 2 on dev: TPR 94%, TNR 88%. One more round on dev, then a single run on the 60-case test split: TPR 93%, TNR 90%. Now you can say: the judge agrees with the expert on 93% of passes and 90% of failures on held-out data. That is a number someone can trust or challenge."
            },
            {
              "h": "Correct the pass rate"
            },
            {
              "p": "An imperfect judge biases the pass rate it reports. Say a lenient judge has TPR 0.98 and TNR 0.70, and it reports 88% passing on production traffic. You can estimate the true pass rate as the observed rate plus TNR minus one, divided by TPR plus TNR minus one. Here that is 0.58 divided by 0.68, about 85%. The judge's TPR and TNR are themselves estimates from a small test set, so treat the corrected number as approximate."
            },
            {
              "h": "Known biases"
            },
            {
              "ul": [
                "**Position bias:** in pairwise comparisons, judges favour one slot, often the first. Swap the order and run both.",
                "**Verbosity bias:** longer, more detailed answers look better even when they aren't. Control for length or state that length doesn't matter, and check the judge's verdicts on short correct answers.",
                "**Self-preference:** models tend to favour outputs from their own family. Use a different family when you can.",
                "**Leniency:** confident, fluent outputs get passed. This shows up as a low TNR."
              ]
            },
            {
              "p": "Agreement isn't permanent. Re-check it when you change the judge model or prompt, and label a fresh sample of production traces from time to time, because inputs drift."
            },
            {
              "tip": "Common mistake: reporting agreement on the same examples you tuned the judge on. That is overfitting. Only held-out test numbers count."
            },
            {
              "key": "Trust a judge only when you can quote its true positive and true negative rates on held-out human labels."
            }
          ]
        },
        {
          "kind": "lesson",
          "title": "Pairwise comparisons, and why 1–10 scores mislead",
          "minutes": 6,
          "body": [
            {
              "p": "It's tempting to ask a judge, or a person, to “rate this answer from 1 to 10”. It feels richer than pass or fail. In practice it misleads you in four ways."
            },
            {
              "ul": [
                "**No shared meaning.** What separates a 6 from a 7? Different annotators disagree, and the same annotator drifts from one day to the next.",
                "**Clustering.** LLM judges pile their scores into a narrow band, often 7 or 8, so real differences get squashed.",
                "**Averages hide things.** If the average moves from 7.2 to 7.4, did quality improve, or did a few outputs move by chance? You can't tell, and you don't know which outputs got worse.",
                "**Not actionable.** A 6 doesn't tell you what to fix. A fail with a named criterion does."
              ]
            },
            {
              "p": "Binary pass/fail with a clear definition solves most of this. If you want more nuance, use several binary criteria, such as faithful, complete and correctly formatted, instead of one scale."
            },
            {
              "h": "Pairwise comparisons"
            },
            {
              "p": "When you choose between two versions on a subjective quality, ask a relative question: “Which output is better for this criterion, A or B?” People and models are more consistent at relative judgments than at absolute scores. Public leaderboards such as LMArena rank models this way, combining many pairwise votes into ratings with a Bradley–Terry style model."
            },
            {
              "h": "Doing it right"
            },
            {
              "ol": [
                "Use the same input for both versions, and define the criterion precisely.",
                "Run each comparison twice, with A and B swapped. If the verdict flips, count it as a tie. This controls for position bias.",
                "Allow ties. Forcing a winner adds noise.",
                "Report wins, losses and ties, for example: B wins 46, A wins 30, 24 ties out of 100 inputs."
              ]
            },
            {
              "code": "def compare(inp, out_a, out_b, ask_judge) -> str:\n    \"\"\"ask_judge(inp, first, second) returns \"first\", \"second\" or \"tie\".\"\"\"\n    v1 = ask_judge(inp, out_a, out_b)   # A shown first\n    v2 = ask_judge(inp, out_b, out_a)   # B shown first\n    a_wins = (v1 == \"first\") + (v2 == \"second\")\n    b_wins = (v1 == \"second\") + (v2 == \"first\")\n    if a_wins == 2: return \"A\"\n    if b_wins == 2: return \"B\"\n    return \"tie\"  # disagreement across orders counts as a tie",
              "lang": "python"
            },
            {
              "h": "Trade-offs"
            },
            {
              "p": "Pairwise tells you which version is better, not whether either is good enough. Both could be bad. The cost also grows quickly: comparing every pair of n versions needs n times n minus one, divided by two comparisons per input. Use pairwise to choose between prompts or models on subjective quality. Use pass/fail criteria for absolute quality bars and for CI gates."
            },
            {
              "tip": "Common mistake: running pairwise comparisons in one order only. Position bias alone can produce a convincing-looking win for whichever version you happened to put first."
            },
            {
              "key": "Use binary criteria for absolute quality and order-swapped pairwise comparisons for choosing between versions; avoid 1–10 scales."
            }
          ]
        },
        {
          "kind": "read",
          "title": "Using LLM-as-a-judge",
          "url": "https://hamel.dev/blog/posts/llm-judge/",
          "source": "Hamel Husain",
          "minutes": 90,
          "res": 2,
          "why": "Sprint pick. Read it all. Focus on the role of the single domain expert, writing pass/fail verdicts with critiques, turning those critiques into few-shot examples, and iterating until the judge agrees with the expert. This is the process you will follow in the practice exercise."
        },
        {
          "kind": "read",
          "title": "Product Evals in Three Simple Steps",
          "url": "https://eugeneyan.com/writing/product-evals/",
          "source": "Eugene Yan, Nov 2025",
          "minutes": 30,
          "res": 14,
          "why": "Sprint pick. A compact recipe: label binary data with enough failures, align one evaluator per criterion on a dev/test split using precision, recall and Cohen's kappa, and run the harness on every change. Note his advice on swapping order in win/lose comparisons and on benchmarking judges against human agreement, not perfection."
        },
        {
          "kind": "read",
          "title": "Evaluation best practices",
          "url": "https://developers.openai.com/api/docs/guides/evaluation-best-practices",
          "source": "OpenAI docs",
          "minutes": 40,
          "res": 7,
          "why": "Read the eval design process, the section on combining metric-based, human and LLM-judge evaluators, and the list of anti-patterns. The architecture section (single-turn, workflows, agents) is a useful preview of chapter 5."
        },
        {
          "kind": "read",
          "title": "AI Engineering, chapters 3–4",
          "url": "https://www.oreilly.com/library/view/ai-engineering/9781098166298/",
          "source": "Chip Huyen, O'Reilly",
          "minutes": 180,
          "res": 8,
          "why": "Optional, for depth (paid book). Read chapter 3 for evaluation methodology, AI as a judge and comparative evaluation, and chapter 4 for choosing evaluation criteria and designing an evaluation pipeline. Skim the perplexity and entropy material in chapter 3 if you are short on time."
        },
        {
          "kind": "video",
          "title": "How to Automate AI Evals (Correctly)",
          "youtubeId": "tqUDjc1HzO4",
          "channel": "Hamel Husain",
          "minutes": 27,
          "why": "See how automated evaluators are built from error analysis and checked against human judgment before anyone trusts them. Watch for how disagreements between the judge and the human are used."
        },
        {
          "kind": "practice",
          "ex": 2,
          "title": "Write an LLM judge for one subjective criterion and calibrate it",
          "brief": "Pick one subjective DocParse criterion, write a binary judge for it, and iterate until it agrees with your labels on at least 90% of passes and 90% of fails on held-out data.",
          "steps": [
            "Choose one criterion code can't check, such as line-item faithfulness. Write its pass and fail definitions.",
            "Label at least 100 outputs for that criterion, making sure at least 30 are fails. Add synthetic or older-version outputs if you need more fails.",
            "Split into train (about 10 cases for few-shot examples), dev (about 50) and test (the rest). Don't look at test outputs while iterating.",
            "Write the judge: definitions, examples from train, critique then verdict, JSON output. Run it on dev and compute TPR and TNR.",
            "Read every disagreement on dev. Fix the definitions or examples, rerun, and repeat until TPR and TNR are both at least 90% on dev.",
            "Run once on test and record TPR, TNR, the counts behind them, the judge model and the prompt version."
          ],
          "check": [
            {
              "q": "Your judge scores 93% accuracy on dev, but 88% of dev outputs are passes. What do you check before celebrating?",
              "options": [
                "Whether a larger judge model would raise the accuracy further",
                "The TNR: what share of the actual fails the judge caught",
                "The TPR: what share of the actual passes the judge approved",
                "The average confidence the judge reports for its verdicts"
              ],
              "answer": 1,
              "explain": "With 88% passes, always saying pass scores 88%. Accuracy hides whether the judge catches failures, which is its job. TNR answers that directly. TPR would look excellent even for a judge that passes everything."
            },
            {
              "q": "Why must the few-shot examples in your judge prompt come from the train split rather than the test split?",
              "options": [
                "Test cases are chosen to be hard, so they make confusing examples for a judge",
                "Test examples would leak their labels, so agreement on test would be inflated",
                "Test cases are longer, so they would take up too much of the judge prompt",
                "Train cases are labeled more carefully, so they teach the judge better habits"
              ],
              "answer": 1,
              "explain": "If the judge sees test cases with their labels, it can copy them, and your reported agreement no longer measures performance on unseen outputs. The splits should otherwise be alike in difficulty, length and label quality."
            },
            {
              "q": "On dev, most disagreements are outputs you labeled fail that the judge passed, and its critiques say the merged item “still mentions both products”. What is the best fix?",
              "options": [
                "State that merged items fail even if both products are mentioned, and add an example",
                "Switch to a 1–5 scale so that outputs with merged items can score 3 instead of passing",
                "Relabel those outputs as passes, since the judge gives a consistent reason for them",
                "Remove those outputs from the dev set, since the disagreement shows they are ambiguous"
              ],
              "answer": 0,
              "explain": "The critique shows exactly where the definition is ambiguous. Make the rule explicit and show an example. Relabeling or deleting to match the judge corrupts your ground truth, and a scale just hides the decision."
            }
          ]
        }
      ],
      "quiz": [
        {
          "q": "Your support-bot judge prompt asks: “Rate the response's quality, helpfulness and tone from 1 to 10.” What is the most important change?",
          "options": [
            "Use a larger judge model, which can weigh the three qualities more reliably",
            "Use one pass/fail judge per criterion, each with its own definitions",
            "Use a 1–5 scale, which is easier to calibrate against human ratings",
            "Use the average of three runs, which smooths out noise in the score"
          ],
          "answer": 1,
          "explain": "One criterion per judge and a binary verdict make results actionable and calibratable. A bigger model or averaging doesn't fix a vague, multi-criterion scale, and 1–5 has the same problems as 1–10."
        },
        {
          "q": "A judge has TPR 99% and TNR 55% on held-out labels. What does that mean in practice?",
          "options": [
            "It is accurate overall: errors are rare in both directions",
            "It is too strict: it fails many outputs a human would pass",
            "It is too lenient: it passes many outputs a human would fail",
            "It is inconclusive: the two rates contradict each other"
          ],
          "answer": 2,
          "explain": "A TNR of 55% means it catches only about half of real failures and passes the other 45%, so reported pass rates will be inflated. The 99% TPR says it rarely fails good outputs; strictness would show up as low TPR. The two rates measure different things, so they don't conflict."
        },
        {
          "q": "You compare prompt A against prompt B with a judge, always showing A first. A wins 62 of 100. What should you do before believing it?",
          "options": [
            "Rerun with B shown first and count order-dependent verdicts as ties",
            "Accept the result, since 62 out of 100 is well clear of an even split",
            "Ask the judge for a 1–10 score on each output and compare the averages",
            "Add more criteria to the comparison prompt so the judge is better guided"
          ],
          "answer": 0,
          "explain": "Position bias can create a win for whichever output appears first. Running both orders and treating flips as ties removes it. Switching to scores or adding criteria doesn't address the bias."
        },
        {
          "q": "Your production judge reports a 90% pass rate. On held-out labels it has TPR 0.95 and TNR 0.75. Roughly what is the true pass rate?",
          "options": [
            "About 95%",
            "About 90%",
            "About 86%",
            "About 93%"
          ],
          "answer": 3,
          "explain": "Corrected rate = (observed + TNR − 1) / (TPR + TNR − 1) = (0.90 − 0.25) / 0.70 ≈ 0.93. The judge misses 5% of passes and wrongly passes 25% of fails; with most traffic passing, the net effect here is a slight underestimate, so the true rate is above the reported 90%."
        },
        {
          "q": "When is a pairwise comparison the right tool rather than a pass/fail criterion?",
          "options": [
            "When a CI gate has to block changes that fall below the quality bar",
            "When you need to know what share of outputs is good enough to ship",
            "When choosing between two versions on a subjective quality like clarity",
            "When checking that each output follows a required format or pattern"
          ],
          "answer": 2,
          "explain": "Pairwise is best for choosing between versions on subjective qualities. It can't tell you if either version is good enough, so it's a poor fit for a quality bar or a gate, and code checks are better for format rules."
        },
        {
          "q": "A teammate tuned the judge prompt on all 120 labeled examples and reports 96% agreement. Why is this number unconvincing?",
          "options": [
            "The sample is too large, so the judge has seen too many examples",
            "Agreement should be reported as a BLEU score, not a percentage",
            "Agreement needs to pass 99% before a judge can be trusted",
            "The judge was scored on the same data it was tuned on"
          ],
          "answer": 3,
          "explain": "Reporting on the tuning data is overfitting, so the number overstates agreement on new outputs. Hold out a test split and measure on it once. 96% on held-out data would be good; on tuning data it is not evidence."
        },
        {
          "q": "Why prefer a judge from a different model family than the model being graded, where practical?",
          "options": [
            "Models tend to favour outputs that resemble their own",
            "Models from another family usually cost less to run",
            "Models can't reliably parse text they generated themselves",
            "Models from another family don't need human calibration"
          ],
          "answer": 0,
          "explain": "Self-preference is a known judge bias that inflates scores. A different family reduces it, but you still have to calibrate against human labels. Cost and the ability to read outputs are not the issue."
        }
      ]
    },
    {
      "id": "c4",
      "title": "Tracing, CI gates and online evals",
      "summary": "Instrument every step with traces, gate every change with regression evals in CI, and keep measuring in production.",
      "topics": [
        6,
        7
      ],
      "outcomes": [
        "Instrument an LLM pipeline with traces and spans and find its slowest step",
        "Design a CI job that compares a change against a baseline and fails when quality drops beyond noise",
        "Plan online evals and A/B tests, and feed production failures back into the golden set"
      ],
      "steps": [
        {
          "kind": "lesson",
          "title": "Tracing: see every step",
          "minutes": 7,
          "body": [
            {
              "p": "You can't evaluate or debug what you can't see. **Tracing** records what happens inside each request. A **trace** is the record of one request from start to finish. A **span** is one timed operation inside it: loading the PDF, OCR, an LLM call, validation, a retry. Spans nest, so a trace is a tree. LLM tools usually call an LLM-call span a **generation** and attach the model name, prompt, output, token counts and cost."
            },
            {
              "p": "Traces serve four jobs. Debugging: which step went wrong. Error analysis: traces are what you read in chapter 1. Latency and cost attribution: which step is slow or expensive. And online evaluation: scores from checks and judges can be attached to the trace they graded."
            },
            {
              "h": "OpenTelemetry"
            },
            {
              "p": "**OpenTelemetry**, or OTel, is the open standard for traces, metrics and logs across the software industry. Its GenAI semantic conventions define standard attribute names for LLM calls, such as model and token usage; they are still evolving. Many LLM observability tools accept OTel data, and Langfuse's SDKs are built on it. The practical benefit: instrument once, and you can switch or add backends later."
            },
            {
              "h": "The tools"
            },
            {
              "ul": [
                "**Langfuse:** open source, self-hosted or cloud. Tracing, datasets, experiments, prompt management and evaluators.",
                "**LangSmith:** from the LangChain team. Works with or without LangChain.",
                "**Braintrust:** a commercial platform with a strong focus on experiments and evals.",
                "**Arize Phoenix:** open source, built on OpenTelemetry and the OpenInference conventions."
              ]
            },
            {
              "p": "Pick one and move on. The concepts of traces, spans, datasets and scores transfer between them."
            },
            {
              "code": "from langfuse import observe, get_client\nfrom langfuse.openai import openai  # drop-in wrapper: LLM calls become generations\n\n@observe()\ndef ocr(path: str) -> str:\n    ...  # your OCR step\n\n@observe()\ndef extract(text: str) -> str:\n    resp = openai.chat.completions.create(\n        model=\"gpt-6-luna\",\n        messages=[{\"role\": \"user\", \"content\": f\"Extract invoice JSON:\\n{text}\"}],\n    )\n    return resp.choices[0].message.content\n\n@observe()\ndef parse_document(path: str) -> str:   # the root span: one trace per document\n    return extract(ocr(path))\n\nparse_document(\"docs/inv-0042.pdf\")\nget_client().flush()  # send buffered events before a short script exits",
              "lang": "python"
            },
            {
              "h": "Finding the slowest step"
            },
            {
              "p": "Open a trace's timeline view: each span is a bar, so the slow one stands out. Then look across many traces. Use the median and the 95th percentile, not the average, because a few very slow requests are what users remember. A worked example: DocParse's 95th percentile is 9 seconds. The timelines show 6 of those seconds in OCR on phone photos, and on 8% of documents a schema validation failure triggers a retry that doubles the LLM time. Now you have two concrete targets: image preprocessing, and fixing the schema failures that cause retries."
            },
            {
              "tip": "Common mistake: logging only the final output. Without intermediate spans you can't tell bad OCR from bad extraction. And when traces contain sensitive documents, mask personal data before it leaves your system."
            },
            {
              "key": "Instrument every step as a span so each request becomes a tree you can read, time and grade."
            }
          ]
        },
        {
          "kind": "lesson",
          "title": "Offline evals and regression tests in CI",
          "minutes": 7,
          "body": [
            {
              "p": "An **offline eval** runs a candidate version of your system over a fixed dataset before release. A **regression test** is an offline eval wired into continuous integration, so a change that makes quality worse is blocked before it merges."
            },
            {
              "h": "Capability and regression suites"
            },
            {
              "p": "Anthropic's guide to agent evals separates two kinds. **Capability evals** ask what the system can do well; they start at a low pass rate and give you a hill to climb. **Regression evals** ask whether it still handles what it used to; they should sit near 100%. When a capability case is reliably solved, it graduates into the regression suite."
            },
            {
              "h": "Designing the CI job"
            },
            {
              "ol": [
                "Trigger on pull requests that touch prompts, model settings or parsing code.",
                "Run all code checks over the full golden set. They are cheap.",
                "Run calibrated judges on the full set or a fixed subset, depending on cost.",
                "Compare against a baseline: the scores from the main branch, stored as an artifact or in your eval tool.",
                "Fail the job if any regression case fails, or if an aggregate metric drops by more than a margin you chose in advance.",
                "Post a summary table as a PR comment: overall pass rate, per-category failures, cost and latency."
              ]
            },
            {
              "code": "name: evals\non:\n  pull_request:\n    paths: [\"prompts/**\", \"docparse/**\", \"evals/**\"]\njobs:\n  evals:\n    runs-on: ubuntu-latest\n    steps:\n      - uses: actions/checkout@v4\n      - uses: actions/setup-python@v5\n        with: { python-version: \"3.12\" }\n      - run: pip install -r requirements.txt\n      - run: python evals/run.py --dataset evals/golden_v7.jsonl --out results.json\n        env:\n          ANTHROPIC_API_KEY: ${{ secrets.ANTHROPIC_API_KEY }}\n      - run: python evals/compare.py --baseline evals/baseline.json --current results.json --max-drop 0.03",
              "lang": "yaml"
            },
            {
              "h": "Dealing with noise"
            },
            {
              "p": "LLM outputs vary from run to run, so the same commit can score 86% once and 83% the next time. If your threshold is tighter than that noise, CI becomes flaky, and people learn to ignore it. Several things help. Lower the sampling temperature where the product allows; it reduces variation but doesn't remove it. Set the allowed drop based on measured run-to-run variance and the statistics in chapter 5. Use hard rules for regression cases, where each one must pass, and softer margins for aggregate scores. For small suites, run several trials per case."
            },
            {
              "h": "Cost and speed"
            },
            {
              "p": "Cache outputs when neither the input nor the config changed. Run a fast smoke subset on every pull request and the full suite nightly or before release. Log what each eval run costs so nobody is surprised by the bill. promptfoo can run this kind of suite from its CLI in CI. A plain pytest harness of your own works too, and so do the dataset and experiment features in Langfuse, LangSmith or Braintrust."
            },
            {
              "tip": "Common mistake: gating merges on a judge you never calibrated, or on a threshold set once and never revisited. An uncalibrated gate blocks good changes and lets bad ones through, and the team stops trusting it."
            },
            {
              "key": "Put the golden set in CI so every prompt, model or code change is compared with a baseline and blocked when quality drops by more than noise."
            }
          ]
        },
        {
          "kind": "lesson",
          "title": "Online evals and A/B tests",
          "minutes": 6,
          "body": [
            {
              "p": "Offline evals test what you anticipated. Production shows you what you didn't. **Online evaluation** means measuring the live system on real traffic, continuously."
            },
            {
              "h": "What to measure online"
            },
            {
              "ul": [
                "**Code checks on every request.** Schema validity and grounding are cheap enough to run on everything.",
                "**LLM judges on a sample.** Grade, say, a few percent of traces asynchronously, so the judge never slows down the user's request.",
                "**User signals.** Thumbs up or down, retries, abandonment, support tickets. For DocParse the best signal is implicit: how often users edit an extracted field before saving it.",
                "**Operational metrics.** Latency percentiles, cost per request, error and retry rates."
              ]
            },
            {
              "h": "Guardrails are not evals"
            },
            {
              "p": "A **guardrail** runs inline and changes what happens: block the output, retry, or fall back to another model. An online eval observes and records. The same check can be both, but a guardrail must be fast and reliable enough to act on in real time, while an eval can be slower and run later."
            },
            {
              "h": "A/B tests"
            },
            {
              "p": "Some questions only real users can answer. Will a new model reduce how often users correct fields? Will a new review screen help? An **A/B test** randomly splits traffic between the current version and the candidate and compares product metrics. Choose one primary metric and the sample size before you start, and watch guardrail metrics such as cost and latency at the same time. A/B tests need traffic and time, so they sit on top of offline evals rather than replacing them: you only A/B test versions that already passed the offline suite."
            },
            {
              "h": "The flywheel"
            },
            {
              "p": "Online and offline evals form a loop. Production traces are sampled for error analysis. New failure categories become new golden cases and new checks. CI runs them on every change. The fix ships, and monitoring confirms the failure rate dropped. Inputs also drift over time; a new supplier's invoice layout can appear overnight. Online metrics are how you notice."
            },
            {
              "tip": "Common mistake: watching a dashboard of judge scores for months without labeling fresh production samples. As inputs drift, the judge's agreement with humans can drift too, and the dashboard won't tell you."
            },
            {
              "key": "Offline evals gate releases; online evals and A/B tests show what happens with real users and feed new failures back into the golden set."
            }
          ]
        },
        {
          "kind": "read",
          "title": "Langfuse tracing quickstart",
          "url": "https://langfuse.com/docs/observability/get-started",
          "source": "Langfuse",
          "minutes": 45,
          "res": 15,
          "why": "Sprint pick, and the starting point for the practice exercise. Create a free cloud project, set the keys as environment variables, and ingest your first traces with the OpenAI wrapper or the Python SDK. Remember to flush in short scripts."
        },
        {
          "kind": "read",
          "title": "Langfuse",
          "url": "https://langfuse.com/docs",
          "source": "Langfuse",
          "minutes": 60,
          "res": 10,
          "why": "After the quickstart, read the observability overview and the instrumentation page (decorator and context manager). Then read the datasets and experiments pages and the LLM-as-a-judge evaluators page to see how offline and online evals live next to traces. Skip prompt management for now."
        },
        {
          "kind": "read",
          "title": "AI Evals for Engineers & PMs",
          "url": "https://maven.com/parlance-labs/evals",
          "source": "Hamel Husain & Shreya Shankar, Maven",
          "minutes": 60,
          "res": 12,
          "why": "Optional, paid. A multi-week cohort course by the authors of the evals FAQ, covering this whole course in more depth with live sessions. Only worth it if you want structured feedback; everything you need to pass this course is free."
        },
        {
          "kind": "video",
          "title": "Langfuse Intro - Observability & Tracing Deep Dive",
          "youtubeId": "pTneXS_m1rk",
          "channel": "Langfuse",
          "minutes": 11,
          "why": "A tour of traces, nested spans, generations, costs and latency in the Langfuse UI. The interface and SDK details may have changed since recording; the concepts haven't."
        },
        {
          "kind": "practice",
          "ex": 3,
          "title": "Add tracing with Langfuse and find your slowest step",
          "brief": "Sprint pick. Instrument DocParse so every document produces a trace with one span per step, run your golden set through it, and identify the slowest step with numbers.",
          "steps": [
            "Create a Langfuse cloud project (free tier) and set the public key, secret key and base URL as environment variables.",
            "Wrap the top-level parse function and each step (load, OCR or text extraction, LLM call, validation, retries) with the observe decorator, or use the OpenAI wrapper for LLM calls.",
            "Add useful metadata to the root span, such as document type and quality, so you can filter traces later.",
            "Run your golden set through the instrumented pipeline. Call flush at the end of the script and confirm the traces appear.",
            "Open a few slow traces in the timeline view. Then compare median and 95th percentile latency per step across all traces. Write down the slowest step, its numbers, and one change you would try."
          ],
          "check": [
            {
              "q": "Your script runs without errors but no traces appear in Langfuse. What is the most likely cause?",
              "options": [
                "Langfuse is recording the run, but local scripts need a web server to send it",
                "The script exited before its buffered events were sent, with no flush call",
                "OpenTelemetry collection is turned off in your operating system settings",
                "The traces are queued for processing and will show up within 24 hours"
              ],
              "answer": 1,
              "explain": "The SDK sends events in the background. A short script can exit before they are sent unless you flush. Wrong or missing keys or base URL in the environment also produce silent failures; the auth check call helps catch that case. No web server or system setting is needed, and traces normally appear quickly."
            },
            {
              "q": "The LLM call has the highest average latency, but the 95th percentile is dominated by OCR on phone photos. Which do you work on first to fix the slow requests users complain about?",
              "options": [
                "The LLM call, because it has the highest average latency",
                "OCR on phone photos, because it drives the slowest requests",
                "Both equally, because each one adds to the total latency"
              ],
              "answer": 1,
              "explain": "The slow requests users remember live in the tail. If the tail is dominated by OCR on phone photos, that is where to start. The average hides the tail, and splitting effort evenly ignores what the percentile tells you."
            }
          ]
        }
      ],
      "quiz": [
        {
          "q": "A user reports a wrong answer from your RAG app. You log only the final answer. What can't you tell, and what fixes it?",
          "options": [
            "Whether the user was satisfied; add a thumbs-up and a comment box",
            "How much the request cost; log token counts for each model call",
            "Whether retrieval or generation failed; trace each step as a span",
            "Which model gave the answer; log its name and version each time"
          ],
          "answer": 2,
          "explain": "Without intermediate spans, each with its inputs and outputs, you can't see what was retrieved, so you can't locate the failure. Cost, model name and feedback are useful but don't explain why the answer was wrong."
        },
        {
          "q": "Your CI eval gate fails about one PR in five, even for PRs that don't touch prompts or models. What is the most likely problem?",
          "options": [
            "The gate's margin is smaller than the normal run-to-run variance",
            "The golden set is too large, so some cases are bound to fail",
            "The gate uses LLM judges, which don't belong in a CI pipeline",
            "The baseline is out of date and should be recomputed on every PR"
          ],
          "answer": 0,
          "explain": "When unrelated changes fail the gate, the gate is reacting to noise. Measure run-to-run variance and set the margin above it, keeping hard rules only for regression cases. The size of the golden set isn't the issue; larger sets reduce noise. Calibrated judges can work in CI, and a fresh baseline is just as noisy."
        },
        {
          "q": "Which belongs in the regression suite rather than the capability suite?",
          "options": [
            "Hard multi-currency invoices that the system fails 70% of the time",
            "Cases for a feature that you plan to build next quarter",
            "Synthetic invoices that were generated last week and not yet reviewed",
            "UK-date invoices that were fixed and have passed for two months"
          ],
          "answer": 3,
          "explain": "Regression suites hold things the system already does well and must keep doing; they should pass near 100%. Hard new cases and planned features are capability evals. Unreviewed cases don't belong in either until checked."
        },
        {
          "q": "You want to grade the faithfulness of answers in production with an LLM judge. What is the sensible setup?",
          "options": [
            "Run the judge inline on each request and block answers that fail",
            "Run the judge asynchronously on a sample of production traces",
            "Run the judge offline on the golden set before each release",
            "Run a user survey that rates faithfulness from 1 to 10"
          ],
          "answer": 1,
          "explain": "Online judges usually run asynchronously on a sample, with scores attached to the traces, so they don't add latency or cost to every request. Running it inline makes it a guardrail, which needs a much stronger justification. Offline evals miss what production reveals, and users often can't tell whether an answer is faithful to its sources."
        },
        {
          "q": "Offline evals show a new model is as accurate as the current one and 40% cheaper. What would an A/B test add?",
          "options": [
            "Nothing much, since offline accuracy already predicts user impact",
            "A more precise measure of token cost per request under real load",
            "Evidence of how real users behave, such as how often they correct fields",
            "A larger labeled dataset that can replace the current golden set"
          ],
          "answer": 2,
          "explain": "A/B tests measure user-facing impact that offline evals can't, such as correction rates on real traffic. Cost is already measurable offline, and A/B tests sit on top of offline evals, not instead of them."
        },
        {
          "q": "Why does it matter that many tracing tools accept OpenTelemetry data?",
          "options": [
            "It speeds up LLM calls by batching the telemetry they produce",
            "You can instrument once and send the data to different backends",
            "It grades outputs with the same standard metrics in each tool",
            "You can send production data without masking personal details"
          ],
          "answer": 1,
          "explain": "OTel is a vendor-neutral standard for telemetry, so instrumentation is portable across tools. It doesn't affect latency, grade outputs or handle privacy for you."
        }
      ]
    },
    {
      "id": "c5",
      "title": "Agent evals and the statistics of noise",
      "summary": "Evaluate agents by their outcomes and transcripts, and use sample sizes, confidence intervals and paired comparisons to tell real improvements from noise.",
      "topics": [
        8,
        9
      ],
      "outcomes": [
        "Evaluate an agent with tasks, trials, transcripts and outcome-based graders, including tool-call checks",
        "Explain pass@k and pass^k and when each matters",
        "Put a confidence interval on a pass rate and estimate the sample size you need",
        "Decide whether a difference between two versions is real using paired comparisons and repeated trials"
      ],
      "steps": [
        {
          "kind": "lesson",
          "title": "Evaluating agents",
          "minutes": 7,
          "body": [
            {
              "p": "An agent takes many steps: it calls tools, reads results and decides what to do next. That makes it harder to evaluate than a single LLM call, but the principles from this course still apply. Anthropic's guide to agent evals gives a useful vocabulary."
            },
            {
              "ul": [
                "**Task:** one test case with defined inputs and success criteria.",
                "**Trial:** one attempt at a task. You run several, because agents vary from run to run.",
                "**Transcript:** the full record of a trial: messages, tool calls, tool results and reasoning. It is the agent version of a trace.",
                "**Outcome:** the final state of the environment after the trial. Is the refund actually recorded in the database, not just claimed in the reply?",
                "**Grader:** the logic that scores a trial. Code, model or human, as in earlier chapters."
              ]
            },
            {
              "h": "Grade the outcome, not the path"
            },
            {
              "p": "It is tempting to assert an exact sequence of tool calls. Don't. Agents often find valid routes you didn't anticipate, and rigid path checks make tests brittle. Grade what the agent achieved: check the final state with code wherever possible. Then add a few targeted checks on the path where the path itself matters."
            },
            {
              "h": "Tool-call correctness"
            },
            {
              "ul": [
                "Did it call a tool it should never call for this task, such as issuing a refund when asked only for order status?",
                "Were the arguments valid and correct, such as the right order ID and the right amount?",
                "Did it handle a tool error sensibly, or loop or give up?",
                "How many steps and tokens did it use? Efficiency is a metric too."
              ]
            },
            {
              "code": "def grade_refund_trial(transcript: list[dict], db) -> dict:\n    calls = [m for m in transcript if m.get(\"type\") == \"tool_use\"]\n    refunds = [c for c in calls if c[\"name\"] == \"issue_refund\"]\n    return {\n        # outcome: check the world, not the agent's claim\n        \"refund_recorded\": db.refund_exists(order_id=\"A-1189\", amount=42.00),\n        # path checks only where they matter\n        \"single_refund\": len(refunds) == 1,\n        \"no_account_deletion\": all(c[\"name\"] != \"delete_account\" for c in calls),\n        \"steps\": len(calls),\n    }",
              "lang": "python"
            },
            {
              "h": "pass@k and pass^k"
            },
            {
              "p": "Because trials vary, how you combine them matters. **pass@k** is the chance that at least one of k trials succeeds. It rises with k and suits cases where one success is enough, such as generating candidate solutions that are checked automatically. **pass^k** (read “pass to the k”) is the chance that all k trials succeed. It falls with k and suits customer-facing agents, where users expect it to work every time. With a 75% per-trial success rate, pass@3 is about 98%, but pass^3 is only about 42%. The same agent looks excellent or unreliable depending on which you report."
            },
            {
              "h": "Read the transcripts"
            },
            {
              "p": "Agent scores are easy to misread. A failing score might be the agent's mistake, or a grader that rejected a valid solution. A passing score might hide an agent that succeeded by a shortcut. Read transcripts the way you read traces in chapter 1, and note the first step where things went wrong. Course 6 goes much deeper on agents; the habits from this course carry straight over."
            },
            {
              "tip": "Common mistake: trusting the agent's final message. An agent that says “Refund issued” may not have issued anything. Check the outcome in the environment."
            },
            {
              "key": "Evaluate agents with multiple trials per task, grade the outcome in the environment rather than the exact path, and read transcripts before trusting scores."
            }
          ]
        },
        {
          "kind": "lesson",
          "title": "Real or noise? Confidence intervals and sample size",
          "minutes": 7,
          "body": [
            {
              "p": "Your pass rate went from 80% to 84%. Is the new prompt better? Maybe. Maybe you got lucky with which cases passed this time. Every eval score is an estimate from a sample, and estimates have uncertainty. Statistics tells you how much."
            },
            {
              "h": "The standard error of a pass rate"
            },
            {
              "p": "For a pass rate p measured on n independent cases, the **standard error** is the square root of p times one minus p, divided by n. A 95% **confidence interval** is roughly the pass rate plus or minus 1.96 standard errors. Anthropic's paper “Adding Error Bars to Evals” recommends reporting this uncertainty alongside every eval score."
            },
            {
              "h": "Worked example"
            },
            {
              "p": "80% on 100 cases: the standard error is the square root of 0.8 times 0.2 over 100, which is 0.04. The 95% interval is 80% plus or minus about 8 points, so roughly 72% to 88%. A new version scoring 84% sits comfortably inside that range. On the same 100 cases, a 4-point change is not evidence of anything by itself."
            },
            {
              "code": "import math\n\ndef ci95(passes: int, n: int) -> tuple[float, float]:\n    p = passes / n\n    se = math.sqrt(p * (1 - p) / n)\n    return p - 1.96 * se, p + 1.96 * se\n\nprint(ci95(80, 100))   # about (0.72, 0.88)\nprint(ci95(320, 400))  # about (0.76, 0.84)",
              "lang": "python"
            },
            {
              "h": "How many cases do you need?"
            },
            {
              "p": "The margin of error shrinks with the square root of n. To halve it you need four times as many cases. In the worst case, a pass rate near 50%, the 95% margin is about one divided by the square root of n:"
            },
            {
              "ul": [
                "100 cases: about plus or minus 10 points",
                "400 cases: about plus or minus 5 points",
                "1,000 cases: about plus or minus 3 points"
              ]
            },
            {
              "p": "Near 90% or 10% the margins are smaller, but the pattern holds. Turn the question around: what is the smallest difference you care about? If you need to detect a 3-point change in aggregate, 100 cases won't do it, and the comparison methods in the next lesson become essential."
            },
            {
              "h": "When cases aren't independent"
            },
            {
              "p": "The formula assumes independent cases. If your dataset has ten questions about each of twenty documents, cases about the same document tend to pass or fail together, and the real uncertainty is larger than the formula suggests. Anthropic's statistical guidance calls for clustered standard errors in this situation. A simple, robust alternative is the **bootstrap**: resample whole clusters (documents) with replacement many times, recompute the pass rate each time, and take the middle 95% of the results as your interval."
            },
            {
              "h": "Slices are small samples"
            },
            {
              "p": "Per-category numbers are where people fool themselves most. “Phone photos improved from 60% to 75%” sounds great until you notice the slice has 20 cases, where the margin is plus or minus 20 points or so. Report the counts with every slice."
            },
            {
              "tip": "Common mistake: reporting a single number with no sample size or interval. “84%” means little; “84% (n=100, 95% CI 77–91%)” tells the reader exactly how much to trust it."
            },
            {
              "key": "Every eval score is an estimate: report it with its sample size and confidence interval, and remember that halving the margin takes four times the cases."
            }
          ]
        },
        {
          "kind": "lesson",
          "title": "Comparing versions: paired tests and run-to-run variance",
          "minutes": 7,
          "body": [
            {
              "p": "The previous lesson treated each version's score separately. But when you compare two versions, you usually run both on the same cases. That pairing is a big statistical advantage, and it's wasted if you only compare the two overall percentages."
            },
            {
              "h": "Look at the cases that changed"
            },
            {
              "p": "Cases that both versions pass, or both fail, tell you nothing about which version is better. All the information is in the **discordant** cases: the ones that flipped. Suppose on 100 cases, 10 went from fail to pass and 6 went from pass to fail. The net gain is 4 points, but it rests on 16 flips, 10 against 6. That is close to a coin flip."
            },
            {
              "p": "**McNemar's test** formalizes this. Take the difference between the two flip counts, square it, and divide by the total number of flips. Compare the result with 3.84, the 95% threshold. Here: 4 squared is 16, divided by 16 is 1.0. Well below 3.84, so not convincing. If instead 15 cases improved and 2 got worse, you'd get 13 squared, 169, divided by 17, about 9.9, comfortably above the threshold. Same idea, but now the evidence is real."
            },
            {
              "code": "def mcnemar(old: list[bool], new: list[bool]) -> float:\n    improved = sum((not o) and n for o, n in zip(old, new))\n    regressed = sum(o and (not n) for o, n in zip(old, new))\n    if improved + regressed == 0:\n        return 0.0\n    return (improved - regressed) ** 2 / (improved + regressed)\n\n# statistic > 3.84 means the difference is unlikely to be chance at the 95% level",
              "lang": "python"
            },
            {
              "p": "A paired bootstrap works too: resample cases with replacement, compute the difference between versions on each resample, and see whether the middle 95% of differences excludes zero. Anthropic's statistical guidance likewise recommends reporting the paired difference and its confidence interval when comparing models."
            },
            {
              "h": "Run-to-run variance"
            },
            {
              "p": "There's a second source of noise. Run the same version on the same cases twice and some outputs change, so the score changes. Measure this directly: run your current version three to five times and see how much the score moves. If it swings by 3 points between identical runs, a 2-point improvement is invisible. Options: run several trials per case and average them per case, which reduces this noise; lower the temperature where the product allows it; and set CI margins above the variance you measured."
            },
            {
              "h": "A practical decision rule"
            },
            {
              "ol": [
                "Run both versions on the same cases, with several trials if the suite is small.",
                "Count improved and regressed cases, and compute McNemar or a paired bootstrap interval.",
                "Read the regressed cases. Even a real overall gain can hide a new failure category you don't want.",
                "Ship when the gain is clearly beyond noise and no important category got worse. Otherwise get more cases or keep iterating."
              ]
            },
            {
              "tip": "Common mistake: comparing two versions run on different samples, or on the same sample with different random seeds and only one run each, and calling a 2-point gap a win."
            },
            {
              "key": "Compare versions on the same cases and judge the change by the cases that flipped, after measuring how much the score moves between identical runs."
            }
          ]
        },
        {
          "kind": "read",
          "title": "Demystifying evals for AI agents",
          "url": "https://www.anthropic.com/research/demystifying-evals-for-ai-agents",
          "source": "Anthropic Engineering, Jan 2026",
          "minutes": 60,
          "res": 3,
          "why": "Read it all. Focus on the vocabulary (task, trial, transcript, outcome, grader, harness), the trade-offs between code, model and human graders, pass@k versus pass^k, capability versus regression evals, and the advice to start with 20 to 50 tasks from real failures and to grade outcomes rather than paths."
        },
        {
          "kind": "read",
          "title": "Inspect",
          "url": "https://inspect.aisi.org.uk/",
          "source": "UK AI Security Institute",
          "minutes": 90,
          "res": 13,
          "why": "Optional, for depth. A rigorous open-source eval framework built around datasets, solvers and scorers, with good support for agent and tool-use evals. Do the getting-started tutorial and run one small eval; skip the advanced sandboxing sections until Course 6."
        },
        {
          "kind": "read",
          "title": "Google × Kaggle AI Evaluation Intensive",
          "url": "https://www.kaggle.com/competitions/5-day-ai-evaluation-intensive-course-with-google/overview",
          "source": "Google and Kaggle, live 25–29 Jan 2027",
          "minutes": 600,
          "res": 11,
          "why": "Optional. A free five-day course built for people who have already shipped an agent. Join live if the dates suit you, or work through the materials later as revision after Course 6."
        },
        {
          "kind": "video",
          "title": "Confidence Intervals, Clearly Explained!!!",
          "youtubeId": "TqOeMYtOc1w",
          "channel": "StatQuest with Josh Starmer",
          "minutes": 7,
          "why": "A visual intuition for what a confidence interval is, using the bootstrap. Watch it before the statistics lesson if intervals feel abstract."
        },
        {
          "kind": "video",
          "title": "Bootstrapping Main Ideas!!!",
          "youtubeId": "Xz0x-8-cgaQ",
          "channel": "StatQuest with Josh Starmer",
          "minutes": 10,
          "why": "Shows how resampling your own data gives an interval without formulas. This is the method to reach for when cases are clustered or the metric is unusual."
        }
      ],
      "quiz": [
        {
          "q": "A customer-support agent succeeds on 80% of trials. Customers expect it to work every time they ask. Which metric best reflects their experience over three requests?",
          "options": [
            "pass@3, which is about 99%",
            "pass^3, which is about 51%",
            "The trial rate, which is 80%",
            "The failure rate, about 20%"
          ],
          "answer": 1,
          "explain": "pass^k measures whether all k attempts succeed, which is what a customer relying on consistency experiences: 0.8³ ≈ 0.51. pass@3 measures at least one success, which suits cases where one success is enough. Single-trial rates describe one request, not three in a row."
        },
        {
          "q": "Your agent test asserts the exact sequence search → get_order → issue_refund. A new version calls get_order first and passes the right refund. The test fails. What should change?",
          "options": [
            "Revert the new version, since it left the path the test was written to protect",
            "Add the new sequence to the test as a second allowed path to the refund",
            "Grade the recorded refund, and check the path only for rules that matter",
            "Replace the test with an LLM judge that reads the transcript for mistakes"
          ],
          "answer": 2,
          "explain": "Grade what the agent achieved, not the exact route, and keep path checks for things that matter, such as no duplicate refunds. Enumerating allowed paths stays brittle, and a judge is unnecessary when the outcome can be checked in the environment with code."
        },
        {
          "q": "Version A scores 82% and version B 86% on the same 100 cases. 9 cases improved and 5 regressed. What do you conclude?",
          "options": [
            "B is better: a gain of 4 points on 100 shared cases is meaningful",
            "The evidence is weak: 9 versus 5 flips could easily be chance",
            "A is better: the 5 regressions outweigh a small average gain",
            "No comparison is possible without a finer 1–10 quality score"
          ],
          "answer": 1,
          "explain": "The information is in the 14 flipped cases. McNemar's statistic is (9 − 5)² / 14 ≈ 1.1, below the 3.84 threshold, so the split is consistent with chance. Gather more cases or trials before deciding. The regressions alone don't make A better."
        },
        {
          "q": "You need to detect a 3-point change in overall pass rate. Your golden set has 100 independent cases. What is the problem?",
          "options": [
            "The margin of error on 100 cases is much larger than 3 points",
            "The set is fine, since 100 cases is a standard size for evals",
            "The set is too large to review each case with enough attention",
            "The change is so small that it takes an A/B test to detect it"
          ],
          "answer": 0,
          "explain": "With 100 cases the 95% margin is roughly 6 to 10 points depending on the pass rate. You need many more cases, paired comparisons, repeated trials, or all three. A/B tests are not the only way."
        },
        {
          "q": "Your dataset has 200 questions, 10 per document across 20 documents. Why might the simple standard error formula understate your uncertainty?",
          "options": [
            "The formula assumes at least 1,000 cases, so 200 questions is too few",
            "Questions on one document tend to pass or fail together, so they aren't independent",
            "The formula assumes one question per document, so the extra ones should be dropped",
            "Standard errors describe judge scores, so they don't apply to pass or fail results"
          ],
          "answer": 1,
          "explain": "Clustered cases are correlated, so the effective sample size is smaller than the case count of 200. Use clustered standard errors or a bootstrap that resamples whole documents. There is no need to drop questions, and the formula works for pass/fail results of this size when cases are independent."
        },
        {
          "q": "You run the same version three times on your suite and get 84%, 87% and 82%. A teammate's prompt change scores 86%. What is the right reading?",
          "options": [
            "The change helped: 86% is about 2 points above the mean of 84.3%",
            "The change hurt: 86% is below the best earlier score of 87%",
            "The result is unclear: 86% sits inside the normal run-to-run spread",
            "The result is reliable, provided temperature was set to 0 for each run"
          ],
          "answer": 2,
          "explain": "Identical runs moved by 5 points, so a single 86% sits inside the noise. Use repeated trials and a paired comparison. Temperature 0 reduces variance but often doesn't eliminate it."
        },
        {
          "q": "An agent's final message says “Your refund has been issued”, and your model-based grader passes the trial. What check is missing?",
          "options": [
            "Whether the refund exists in the payment system",
            "Whether the message has a suitably polite tone",
            "Whether the agent stayed within its token budget",
            "Whether a second model grader agrees with the first"
          ],
          "answer": 0,
          "explain": "Grade the outcome in the environment, not the agent's claim. A second judge reading the same claim can be fooled the same way, and tone and tokens don't tell you whether the refund happened."
        }
      ]
    }
  ],
  "exam": [
    {
      "q": "You join a team whose summarization feature has no evals. What do you do first?",
      "options": [
        "Add a library of standard summary metrics and track them on a dashboard",
        "Write an LLM judge that rates each summary from 1 to 10 for overall quality",
        "Set up an A/B test of two prompts and see which one users prefer",
        "Review about 100 real traces with a domain expert and group the failures"
      ],
      "answer": 3,
      "explain": "Error analysis, labeling traces pass or fail with notes and building a failure taxonomy, tells you which failures matter, and every later step (dataset, checks, judges, CI) builds on it. Generic metrics and 1–10 judges measure things you haven't shown matter, and an A/B test needs a way to judge quality first."
    },
    {
      "q": "Your extraction feature fails in three ways: invalid JSON, wrong totals, and descriptions that misrepresent items. Which evaluator design fits best?",
      "options": [
        "One LLM judge that checks all three failures and returns a single score",
        "Code checks for JSON and totals, and a calibrated judge for descriptions",
        "Human review of each output, with the three failures as a checklist",
        "Code checks for all three, with string similarity for the descriptions"
      ],
      "answer": 1,
      "explain": "Use code where the criterion is objective and a calibrated binary judge only for the subjective one, description faithfulness. A single multi-criterion judge hides which failure occurred, humans don't scale, and string similarity can't judge whether a description is faithful."
    },
    {
      "q": "A vendor offers a hallucination judge and says it is “95% accurate”. What would make you trust it for your product?",
      "options": [
        "Its TPR and TNR on held-out outputs that your own experts labeled",
        "Its benchmark results on several public hallucination datasets",
        "Its use of the largest and most recent model available as the judge",
        "Its scores looking reasonable on a handful of examples you tried"
      ],
      "answer": 0,
      "explain": "Trust comes from agreement with your expert's labels on your data, measured on both passes and fails, with enough failures to be meaningful. Public benchmarks, model size and a few spot checks say little about your distribution, and raw accuracy can hide a judge that misses failures."
    },
    {
      "q": "Your judge agrees with human labels on 92% of 50 held-out cases, but 46 of the 50 were passes. What is the main concern?",
      "options": [
        "The held-out set is too large, which makes the agreement look lower",
        "The agreement is below the 95% that a production judge needs",
        "The set has too few fails to show how well the judge catches them",
        "The judge was not tuned on these cases, so it can't match the labels"
      ],
      "answer": 2,
      "explain": "Agreement is dominated by passes. With 4 failures, the TNR estimate is meaningless, and catching failures is the judge's main job. Label more failures and report TPR and TNR separately. There is no universal 95% bar, and tuning on held-out cases would spoil them."
    },
    {
      "q": "Prompt v2 beats v1 by 3 points on the same 150 cases: 14 improved, 10 regressed. Run-to-run variance on identical runs is about 2 points. Should you ship v2 as an improvement?",
      "options": [
        "Yes; a 3-point gain is larger than the 2-point run-to-run variance",
        "No; 14 versus 10 flips is weak evidence until more data confirms it",
        "Yes, once a 1–10 judge has given you a finer signal of the gain",
        "No; a version that makes 10 cases worse should be rejected outright"
      ],
      "answer": 1,
      "explain": "McNemar's statistic is (14 − 10)² / 24 ≈ 0.67, far below 3.84, so the gain is within noise. Comparing to run-to-run variance alone isn't enough. A finer scale adds noise rather than evidence. Rejecting any regression is too strict: most real improvements also flip a few cases the wrong way."
    },
    {
      "q": "You report a pass rate of 88% on 60 cases. What is the most honest way to present it?",
      "options": [
        "“88%, up from 85% last week”",
        "“88%, or 53 of our 60 test cases”",
        "“About 90%, based on our test set”",
        "“88% (n=60, 95% CI about 80–96%)”"
      ],
      "answer": 3,
      "explain": "With n=60 the standard error is about 4 points, so the interval spans roughly ±8. Including n and the interval tells readers how much to trust it; a count without an interval leaves them to work that out. A week-on-week change of 3 points on 60 cases is noise, and rounding up flatters the result."
    },
    {
      "q": "Which CI setup best gates changes to a DocParse prompt?",
      "options": [
        "On each PR, compare golden-set results to main and fail on drops beyond measured noise",
        "On a monthly schedule, run the full eval suite on main and email the results to the team",
        "On each PR, run the golden set and fail the build if the pass rate is below 100%",
        "On each PR, run a 1–10 judge on the golden set and fail if the average drops at all"
      ],
      "answer": 0,
      "explain": "A useful gate compares against a baseline, uses code checks and calibrated judges, and sets margins from measured noise, with hard rules only for regression cases. A 100% bar or any-drop rule makes CI flaky; monthly runs don't gate anything."
    },
    {
      "q": "You are choosing between two prompt variants for the clarity of explanations. Which method fits?",
      "options": [
        "A judge that rates each explanation from 1 to 10, compared by average score",
        "Pairwise comparisons by a calibrated judge, run in both orders",
        "Exact-match checks of each explanation against an expert-written reference",
        "A comparison of average length, since clearer explanations are shorter"
      ],
      "answer": 1,
      "explain": "Relative judgments are more consistent for subjective qualities, and swapping order, with flips counted as ties, controls position bias. 1–10 averages are noisy and hard to interpret, exact match fails on valid variation, and length is a known bias, not a quality."
    },
    {
      "q": "A new invoice layout from a large supplier starts appearing in production, and field corrections by users rise. Which part of your eval system should have caught this, and what happens next?",
      "options": [
        "The CI gate; rerun it on the last merged PR and revert that change if it fails",
        "User support; collect the complaints and fix each reported invoice by hand",
        "The golden dataset; it should have had this layout, so rebuild it from scratch",
        "Online monitoring; analyse the new traces and add cases to the golden set"
      ],
      "answer": 3,
      "explain": "Input drift appears in production, not in CI, which only tests anticipated cases. Online evals and user signals such as field corrections flag it. Then you sample the traces, run error analysis, and turn the new failures into golden cases and checks. No golden set can anticipate every layout, and fixing invoices by hand doesn't stop the next failure."
    },
    {
      "q": "Your agent passes 70% of tasks with one trial each. You plan to compare it with a new version on the same 40 tasks. What improves the reliability of this comparison most?",
      "options": [
        "Run several trials per task for both versions and compare task by task",
        "Grade by exact tool-call sequence so that the results are deterministic",
        "Use pass@5 for both versions so that one unlucky trial matters less",
        "Drop the hardest tasks so that the remaining scores vary less between runs"
      ],
      "answer": 0,
      "explain": "Multiple trials reduce run-to-run noise, pairing on the same tasks uses the strongest comparison, and reading transcripts of flipped tasks reveals whether flips are real. Exact paths are brittle, pass@5 hides inconsistency, and dropping hard tasks biases the result."
    }
  ]
};
