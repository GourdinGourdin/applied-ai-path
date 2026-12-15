import type { LessonCourse } from "./types";

export const lessons: LessonCourse = {
  "courseId": "p10",
  "chapters": [
    {
      "id": "c1",
      "title": "The interview loop and the coding round",
      "summary": "Learn what each round of an applied AI engineer loop tests, then drill the coding patterns and practical-coding habits that get you through the technical screen.",
      "topics": [
        0
      ],
      "outcomes": [
        "Name the rounds of a typical applied AI engineer loop and what each one scores",
        "Recognise when a problem calls for hashing, two pointers, BFS or DFS, or a heap",
        "Run a practical coding round out loud: clarify, plan, code, test"
      ],
      "steps": [
        {
          "kind": "lesson",
          "title": "The applied AI engineer interview loop",
          "minutes": 5,
          "body": [
            {
              "p": "Before you prepare for anything, you need a map. Most applied AI engineer loops are a normal software engineering loop with AI rounds added. If you know what each round scores, you can prepare for the score instead of for everything at once."
            },
            {
              "h": "The rounds you will meet"
            },
            {
              "ol": [
                "**Recruiter screen**, about 30 minutes. Motivation, background, logistics, salary expectations. You need a crisp two-minute story and one project you can name in a sentence.",
                "**Technical screen**, 45 to 60 minutes. Either a LeetCode-style easy or medium problem, or practical coding: parse some data, call an API, write tests. Sometimes a few LLM concept questions.",
                "**Take-home or live build**, from two hours to a week. Build a small RAG, agent or extraction system, with an eval set and a short write-up of trade-offs.",
                "**AI system design**, 45 to 60 minutes. Design a GenAI system end to end, such as a support agent or a document pipeline, plus classic scaling questions.",
                "**Project deep dive**, about 45 minutes. One of your projects, in depth. Every number and every decision is fair game.",
                "**Behavioral**, 30 to 45 minutes. Ownership, ambiguity, conflict, failure. Forward-deployed roles often add a customer role-play."
              ]
            },
            {
              "p": "Not every company runs every round. Startups often replace the coding screen with a paid or timed take-home. Larger product companies keep the classic coding screen and add an LLM round. Ask the recruiter which rounds you will have and how long each lasts. That is a normal question, and the answer tells you what to practise."
            },
            {
              "h": "What each round is really scoring"
            },
            {
              "p": "Each round looks for a different signal. The coding round checks that you can turn a vague problem into correct, tested code while explaining your thinking. The AI rounds check judgment: do you measure quality, do you know when not to use an LLM, do you think about cost and failure. The deep dive checks that you actually built what your CV says. The behavioral round checks how you work with people when things go wrong."
            },
            {
              "p": "Here is a worked example. Two candidates get the same RAG question. The first lists every technique they know: hybrid search, reranking, query rewriting, graph RAG. The second says they would start with a simple pipeline, build a 30-question eval set, look at failures, and add reranking only if recall at five was the bottleneck. The second candidate usually scores higher, because the round is scoring judgment, not vocabulary."
            },
            {
              "h": "How this course maps to the loop"
            },
            {
              "ul": [
                "This chapter: the coding screen.",
                "Chapter 2: LLM concept questions, the live build and the shape of a system design answer.",
                "Chapter 3: take-homes and project deep dives.",
                "Chapter 4: behavioral stories.",
                "Chapter 5: the portfolio that gets you the interview in the first place.",
                "Chapter 6: mock interviews, the job search and negotiation."
              ]
            },
            {
              "tip": "Do not wait until you feel ready to apply. Projects get you interviews, and interviews are the best practice for interviews. Start applying to a few companies while you work through this course."
            },
            {
              "key": "Prepare for what each round scores, not for every possible question: correct tested code, measured judgment, real projects and honest stories."
            }
          ]
        },
        {
          "kind": "lesson",
          "title": "Five patterns that cover most easy and medium problems",
          "minutes": 7,
          "body": [
            {
              "p": "Applied AI roles rarely ask hard algorithm puzzles. They do ask easy and medium problems, and those come from a small set of patterns. Learn to spot the pattern from the problem statement and you will rarely start from a blank page."
            },
            {
              "h": "1. Hashing: trade memory for speed"
            },
            {
              "p": "When a problem asks whether you have seen something before, counting things, or finding a matching pair, reach for a dictionary or a set. A lookup in a hash map takes constant time on average, so a nested loop that costs n squared often becomes a single pass. The classic example is two sum: find two numbers in an unsorted list that add up to a target. For each number, check whether its complement is already in the dictionary, and if not, store the number with its index."
            },
            {
              "code": "def two_sum(nums: list[int], target: int) -> list[int]:\n    seen: dict[int, int] = {}  # value -> index\n    for i, x in enumerate(nums):\n        if target - x in seen:\n            return [seen[target - x], i]\n        seen[x] = i\n    return []",
              "lang": "python"
            },
            {
              "h": "2. Two pointers: walk inward or side by side"
            },
            {
              "p": "When the input is sorted, or you compare the two ends of a sequence, use two indices. One starts at the left, one at the right, and you move whichever one brings you closer to the goal. Checking a palindrome, finding a pair in a sorted array, and merging two sorted lists are all two-pointer problems. A close cousin is the sliding window, where both pointers move right and the window between them holds the current candidate, such as the longest substring without repeats."
            },
            {
              "h": "3. BFS: shortest path in an unweighted graph"
            },
            {
              "p": "Breadth-first search explores everything one step away, then two steps, and so on. That is why it finds the shortest path when every edge costs the same. Grids are graphs in disguise: each cell is a node and its neighbours are the edges. Use a queue from `collections.deque` and mark cells as visited when you add them, not when you pop them, or you will add the same cell many times."
            },
            {
              "code": "from collections import deque\n\ndef shortest_path(grid: list[str], start: tuple[int, int], goal: tuple[int, int]) -> int:\n    rows, cols = len(grid), len(grid[0])\n    queue = deque([(start, 0)])\n    seen = {start}\n    while queue:\n        (r, c), dist = queue.popleft()\n        if (r, c) == goal:\n            return dist\n        for dr, dc in ((1, 0), (-1, 0), (0, 1), (0, -1)):\n            nr, nc = r + dr, c + dc\n            if 0 <= nr < rows and 0 <= nc < cols and grid[nr][nc] != \"#\" and (nr, nc) not in seen:\n                seen.add((nr, nc))\n                queue.append(((nr, nc), dist + 1))\n    return -1",
              "lang": "python"
            },
            {
              "h": "4. DFS: explore everything reachable"
            },
            {
              "p": "Depth-first search goes as deep as it can before backing up. Use it to count connected regions, such as islands in a grid, to walk a tree, to detect cycles, or to generate combinations with backtracking. It is usually written recursively. Mention that very deep recursion can hit Python's recursion limit, and that an explicit stack avoids it."
            },
            {
              "h": "5. Heaps: the best k of many"
            },
            {
              "p": "When a problem says top k, k closest, k most frequent, or merge k sorted lists, think heap. Python's `heapq` is a min-heap. To keep the k largest items of a long stream, push each item and pop the smallest whenever the heap grows past k. That costs n log k time and only k memory, which beats sorting everything when k is small."
            },
            {
              "code": "import heapq\nfrom collections import Counter\n\ndef top_k_frequent(words: list[str], k: int) -> list[str]:\n    counts = Counter(words)\n    return [w for w, _ in heapq.nlargest(k, counts.items(), key=lambda kv: kv[1])]",
              "lang": "python"
            },
            {
              "h": "How to practise"
            },
            {
              "p": "Work by pattern, not at random. Do three to five problems per pattern until you can name the pattern within a minute of reading a new problem. Give each problem about 25 minutes. If you are stuck, read the solution, close it, and write it again the next day from memory. State the time and space complexity of every solution out loud."
            },
            {
              "tip": "A common mistake is grinding hundreds of problems silently. In the interview you must talk, so practise talking. A solution you can explain beats a faster one you cannot."
            },
            {
              "key": "Hashing, two pointers, BFS, DFS and heaps cover most easy and medium problems; learn to name the pattern from the problem statement."
            }
          ]
        },
        {
          "kind": "lesson",
          "title": "Practical coding rounds and thinking out loud",
          "minutes": 6,
          "body": [
            {
              "p": "Many AI teams have replaced puzzles with practical coding. You get a realistic task, such as parsing a log file, calling a flaky API with retries, or building a small class, and 45 to 60 minutes. The bar is working, readable, tested code, delivered while you explain what you are doing."
            },
            {
              "h": "A process that works for both kinds of round"
            },
            {
              "ol": [
                "**Clarify.** Restate the problem in your own words. Ask about input size, edge cases, and what to return when the input is empty or malformed.",
                "**Example.** Work one small example by hand. This often reveals the pattern and catches misunderstandings early.",
                "**Plan.** Say your approach and its complexity before you type. If you only see a brute-force solution, say so and code it; a working slow solution beats an unfinished fast one.",
                "**Code.** Write clear names and small functions. Keep talking, but do not narrate every keystroke.",
                "**Test.** Run your own examples, then edge cases: empty input, one item, duplicates, bad data."
              ]
            },
            {
              "h": "A worked practical example"
            },
            {
              "p": "Suppose the task is: given a file of LLM call logs, one JSON object per line with a user id, token counts and latency, return the total cost per user and the 95th percentile latency. A strong candidate asks how prices are given, what to do with malformed lines, and whether the file fits in memory. They write a parsing function that skips and counts bad lines, an aggregation function, and a few tests. Then they say what they would add with more time, such as streaming the file or adding type validation with Pydantic."
            },
            {
              "code": "import json\nfrom collections import defaultdict\n\ndef cost_per_user(lines: list[str], price_in: float, price_out: float) -> dict[str, float]:\n    totals: dict[str, float] = defaultdict(float)\n    for line in lines:\n        try:\n            rec = json.loads(line)\n            totals[rec[\"user\"]] += rec[\"tokens_in\"] * price_in + rec[\"tokens_out\"] * price_out\n        except (json.JSONDecodeError, KeyError):\n            continue  # say out loud: in production I'd count and log these\n    return dict(totals)\n\ndef test_skips_bad_lines():\n    lines = ['{\"user\": \"a\", \"tokens_in\": 10, \"tokens_out\": 5}', \"not json\"]\n    assert cost_per_user(lines, 1.0, 2.0) == {\"a\": 20.0}",
              "lang": "python"
            },
            {
              "h": "When the interviewer allows an AI assistant"
            },
            {
              "p": "Some companies now allow, or even expect, an AI coding assistant in the practical round. Ask at the start. If it is allowed, the score moves from typing to judgment. Interviewers watch whether you give the assistant a clear task, read what it produces, catch its mistakes, and test the result. Accepting a large block of generated code you cannot explain is worse than writing less code yourself."
            },
            {
              "h": "Thinking out loud without rambling"
            },
            {
              "p": "Silence is the most common failure. The interviewer cannot give credit, or a hint, for thinking they cannot hear. Say what you are considering and why you are rejecting it. When stuck, say what you know: the brute force, the part that is slow, the data structure that might help. Interviewers often give hints to candidates who show their reasoning."
            },
            {
              "tip": "Leave the last five to ten minutes for testing. Candidates who finish coding and say “I think it works” lose points that a two-minute test run would have earned."
            },
            {
              "key": "Clarify, plan, code, test, and keep talking: interviewers score your process as much as your final code."
            }
          ]
        },
        {
          "kind": "read",
          "title": "Grind 75",
          "url": "https://www.techinterviewhandbook.org/grind75/",
          "source": "Tech Interview Handbook",
          "minutes": 300,
          "res": 7,
          "why": "Your main problem list. Set the weeks and hours you actually have, then filter to easy and medium problems on arrays, hashing, two pointers, BFS and DFS, and heaps. Skip dynamic programming and the hard problems for now; applied AI loops rarely go there."
        },
        {
          "kind": "video",
          "title": "How I would learn Leetcode if I could start over",
          "youtubeId": "aHZW7TuY_yo",
          "channel": "NeetCodeIO",
          "minutes": 18,
          "why": "Watch for his study method, built around learning the core patterns rather than memorising individual problems. It sets up how to use the two problem lists in this chapter."
        },
        {
          "kind": "read",
          "title": "NeetCode roadmap",
          "url": "https://neetcode.io/roadmap",
          "source": "NeetCode",
          "minutes": 120,
          "res": 0,
          "why": "Use the roadmap as a map of patterns and its free video walkthroughs when you are stuck on a problem. Focus on the Arrays and Hashing, Two Pointers, Sliding Window, Trees, Graphs and Heap nodes. Optional, for depth: the rest of the NeetCode 150 once Grind 75 feels comfortable."
        }
      ],
      "quiz": [
        {
          "q": "You must check whether any two numbers in an unsorted list of 100,000 integers add up to a target. Which approach do you describe first?",
          "options": [
            "Two nested loops over the list, because it is not sorted",
            "One pass with a set, checking each number's complement",
            "Sort the list, then binary search for each complement",
            "A breadth-first search that expands pairs from each number"
          ],
          "answer": 1,
          "explain": "A hash-based single pass is O(n) time. Nested loops are O(n²) and too slow at this size, and a search over pairs is no better. Sorting plus two pointers or binary search works in O(n log n) but is slower and loses the original indices; it is the fallback when memory is tight."
        },
        {
          "q": "A problem asks for the fewest moves from one cell of a grid to another, where every move costs the same. Which approach fits?",
          "options": [
            "Depth-first search, stopping at the first path that reaches the goal",
            "A min-heap of all the cells, popped in order of their row number",
            "Breadth-first search with a queue, marking cells visited on enqueue",
            "Two pointers, one from each end of the grid, moving to the middle"
          ],
          "answer": 2,
          "explain": "BFS explores by distance layer, so the first time it reaches the goal is the shortest path in an unweighted graph. DFS finds a path, not necessarily the shortest. Marking on enqueue prevents adding the same cell many times."
        },
        {
          "q": "You need the 10 most frequent error codes from a log of 50 million lines. What is the most sensible plan?",
          "options": [
            "Count with a dictionary, then keep the top 10 with a heap",
            "Sort all 50 million lines by error code, then scan for runs",
            "Move two pointers over the raw log and compare the codes",
            "Store every line in a list and call max() on it ten times"
          ],
          "answer": 0,
          "explain": "Counting is a hashing job; picking the top k from the counts is a heap job, costing n log k with only k items held. Sorting everything works but does far more work than needed. Calling max() ten times on raw lines does not count frequencies at all."
        },
        {
          "q": "In a practical coding round you finish your code with 10 minutes left. What gives you the most credit?",
          "options": [
            "Refactor variable and function names so the code looks more professional",
            "Tell the interviewer it should work, and ask how the team tests its code",
            "Rewrite the solution in a shorter style that shows your language skills",
            "Run it on edge cases such as malformed records, and fix what breaks"
          ],
          "answer": 3,
          "explain": "Practical rounds score working, tested code. Testing your examples and edge cases finds bugs while you can still fix them and shows the habit the interviewer is looking for. Cosmetic refactors and clever rewrites add risk and little signal."
        },
        {
          "q": "Five minutes in, you only see a slow brute-force solution. What should you do?",
          "options": [
            "Stay quiet and keep thinking until you find the optimal approach",
            "Explain the brute force and its cost, and offer to code it first",
            "Ask the interviewer which algorithm they would like you to use",
            "Start coding a guess at the optimal solution and explain it later"
          ],
          "answer": 1,
          "explain": "A stated brute force shows you can solve the problem and gives the interviewer something to hint from while you look for better. Silence earns no credit, asking for the algorithm hands over the part being scored, and an unexplained guess that fails earns less than a working slow solution."
        },
        {
          "q": "The interviewer says you may use an AI coding assistant. What are they most likely scoring?",
          "options": [
            "How quickly you get from the problem statement to a full solution",
            "Whether you can solve it without relying on the assistant at all",
            "How well you direct it, check its output and test the result",
            "How much of the code you can get the assistant to write for you"
          ],
          "answer": 2,
          "explain": "When assistants are allowed, typing speed stops mattering and judgment becomes the signal: a clear task, careful review, catching mistakes and tests. Refusing to use an allowed tool is not a failure, but it wastes time the others will spend on testing."
        }
      ]
    },
    {
      "id": "c2",
      "title": "AI technical questions, the live build and system design",
      "summary": "Answer LLM concept questions in a shape interviewers can score, review the fundamentals with the question bank, and learn how the live build and AI system design rounds run.",
      "topics": [
        1
      ],
      "outcomes": [
        "Answer an LLM concept question with a definition, mechanism, trade-off and example from your own work",
        "Explain the core fundamentals (tokens, context, sampling, embeddings, RAG, evals, agents, cost) in two minutes each",
        "Structure a 60–90 minute live LLM build and the first ten minutes of an AI system design round"
      ],
      "steps": [
        {
          "kind": "lesson",
          "title": "How AI concept questions are scored",
          "minutes": 6,
          "body": [
            {
              "p": "AI concept questions sound like quiz questions: what is an embedding, what does temperature do, when would you fine-tune. They are not scored like a quiz. The interviewer wants to know whether you understand the idea well enough to make decisions with it."
            },
            {
              "h": "A shape for every answer"
            },
            {
              "ol": [
                "**Define it in one sentence**, in plain words.",
                "**Explain the mechanism**: what actually happens inside.",
                "**Give the trade-off**: when it helps, when it hurts, what it costs.",
                "**Ground it in your work**: where you used it and what you measured.",
                "**Say how you would check it**: the eval or metric that tells you it worked."
              ]
            },
            {
              "h": "A worked example"
            },
            {
              "p": "Question: what does temperature do? A weak answer is “it controls creativity.” That is a slogan, not an explanation. A strong answer goes like this. Temperature rescales the model's scores before they become probabilities for the next token. A low temperature sharpens the distribution, so the most likely token wins more often. A high temperature flattens it, so less likely tokens get picked more. For extraction or classification you want low temperature and repeatable outputs. For brainstorming you might raise it. Even at zero, outputs are not guaranteed to be identical across calls, so you still need validation. In my extraction project I kept it low and checked outputs with a Pydantic schema, and I measured field accuracy on a labelled set instead of trusting that low temperature meant correct."
            },
            {
              "p": "That answer takes about a minute. It shows understanding, a decision, a caveat and evidence. Notice that the last part, your own project, is what separates you from someone who read a glossary."
            },
            {
              "h": "The depth ladder"
            },
            {
              "p": "Interviewers keep asking “why?” until you reach the edge of what you know. That is normal and expected. When you reach your edge, say so, then reason. For example: I have not used that vector database, but I would compare it on filtering support, hybrid search, operations cost and whether it fits our existing Postgres. Honest reasoning scores well. Bluffing scores badly, because the next question exposes it."
            },
            {
              "h": "Common traps"
            },
            {
              "ul": [
                "Listing techniques without saying when you would use them.",
                "Answering a different, easier question than the one asked.",
                "Giving exact prices or benchmark numbers you are not sure of. Describe the principle instead.",
                "Treating the LLM as the answer to everything. Saying when you would not use one is a strong signal."
              ]
            },
            {
              "tip": "Keep answers to one or two minutes, then stop. Let the interviewer choose where to dig. A five-minute monologue hides the parts they wanted to hear."
            },
            {
              "key": "Define, explain the mechanism, give the trade-off, ground it in your project, and say how you would measure it."
            }
          ]
        },
        {
          "kind": "lesson",
          "title": "The fundamentals you must explain in two minutes",
          "minutes": 7,
          "body": [
            {
              "p": "The question bank on the Interview practice page holds the questions applied AI interviews keep asking, grouped into LLM fundamentals, prompting and context, RAG, agents and tools, evals and production, and behavioral and projects. This lesson is a fast review of the core ideas behind them. If any line below feels shaky, go back to the course that taught it."
            },
            {
              "h": "How the model works"
            },
            {
              "ul": [
                "**Tokens.** Models read and write tokens, which are chunks of text, not words. Token counts drive cost, latency and context limits, and tokenization explains odd failures with spelling, counting letters and some arithmetic.",
                "**Next-token prediction.** A model predicts a probability for every possible next token; sampling settings such as temperature and top-p decide which one is picked.",
                "**Context window.** Everything the model sees in one call: system prompt, tools, history, documents, the question. Longer is not free. Cost and latency grow, and models can use information buried in a long context less reliably, so retrieval and trimming still matter.",
                "**Reasoning models.** They spend extra output tokens thinking before answering. You control the spend with an effort or thinking-budget setting. Give them goals and constraints rather than step-by-step scripts."
              ]
            },
            {
              "h": "Building with models"
            },
            {
              "ul": [
                "**Prompt, RAG or fine-tune.** Prompt first. Add retrieval when the model needs knowledge it lacks or that changes often. Fine-tune for a stable, narrow task where you need consistent format or a cheaper model, not to teach new facts.",
                "**Embeddings.** Vectors that place similar texts near each other. They power semantic search, but miss exact terms such as product codes, which is why hybrid search adds keyword search.",
                "**Structured outputs.** Ask for JSON that matches a schema, validate it, and retry on failure.",
                "**Agents.** A loop where the model chooses tools, you run them and feed results back, until it answers or hits a budget. Use them for open-ended tasks; use a fixed workflow when the steps are known."
              ]
            },
            {
              "h": "Shipping it"
            },
            {
              "ul": [
                "**Evals.** Start from error analysis on real outputs, write pass or fail checks per failure mode, use code checks where you can and a calibrated LLM judge where you cannot.",
                "**Hallucination.** Reduce it with grounding, citations, permission to say “I don't know”, and checks; you cannot remove it entirely.",
                "**Cost and latency.** Measure first, then prompt caching, shorter context, routing easy requests to smaller models, streaming, batching offline work, and caching frequent answers.",
                "**Safety.** Treat retrieved and tool content as data, not instructions. Prompt injection has no complete fix, so limit what an agent can do."
              ]
            },
            {
              "p": "Here is how to use this list. Pick one line, set a two-minute timer, and explain it out loud as if to an interviewer, using the answer shape from the previous lesson. If you run out of things to say after thirty seconds, that is your study list for the week."
            },
            {
              "tip": "Interviewers love the question “when would you not use an LLM?” Have an answer ready: when a rule, a regular expression, a lookup or a small classifier does the job more cheaply and predictably."
            },
            {
              "key": "Every fundamental is really a trade-off question: know what each idea costs, when it fails, and how you would measure it."
            }
          ]
        },
        {
          "kind": "lesson",
          "title": "The live LLM build and the AI system design round",
          "minutes": 7,
          "body": [
            {
              "p": "Two rounds are specific to AI roles: a live build, where you write a small LLM feature in 60 to 90 minutes, and AI system design, where you design a whole system on a whiteboard. Both reward the same habit: start simple, measure, then improve."
            },
            {
              "h": "The live build"
            },
            {
              "p": "A typical prompt: extract fields from these ten invoices, or answer questions over this folder of docs. Here is a plan for 75 minutes."
            },
            {
              "ol": [
                "**Ten minutes: clarify and plan.** What fields, what output format, what counts as correct? Write down five to ten test cases with expected answers right away.",
                "**Twenty minutes: the simplest end-to-end version.** One model call, structured output validated against a schema, run on one example.",
                "**Fifteen minutes: an eval loop.** Run all cases, print pass or fail per case, and show the failures.",
                "**Twenty minutes: one improvement driven by the failures.** Better instructions, an example in the prompt, a retry on validation errors, or a retrieval fix.",
                "**Ten minutes: summarise.** The score before and after, what still fails, and what you would do next."
              ]
            },
            {
              "code": "cases = [\n    {\"doc\": \"invoices/001.txt\", \"expected\": {\"total\": \"1250.00\", \"currency\": \"EUR\"}},\n    # ... nine more\n]\n\npassed = 0\nfor case in cases:\n    got = extract(open(case[\"doc\"]).read())  # your LLM call, returns a validated dict\n    ok = all(got.get(k) == v for k, v in case[\"expected\"].items())\n    passed += ok\n    if not ok:\n        print(case[\"doc\"], \"expected\", case[\"expected\"], \"got\", got)\nprint(f\"{passed}/{len(cases)} passed\")",
              "lang": "python"
            },
            {
              "p": "The ten-case eval is what most candidates skip, and it is what interviewers remember. A small, honest score with a list of failures beats a polished demo on a single example."
            },
            {
              "h": "AI system design: the first ten minutes"
            },
            {
              "p": "The full method is taught in the AI system design course. Here is the opening that sets up a good round. First, clarify the users and the job: who asks what, and what does a good answer look like? Second, get numbers: requests per day, documents, latency target, budget per request. Third, sketch the simplest architecture that could work, end to end, before adding parts. Then spend the rest of the time on what makes it AI system design rather than plain system design: the data and retrieval, model choice and routing, the evaluation plan offline and online, failure modes and guardrails, and cost."
            },
            {
              "p": "Worked example: a support agent that can issue refunds. Strong candidates ask early about refund limits and who approves them, propose a human approval step above a threshold, and say how they would test that the agent never refunds without approval. That one decision shows more judgment than a long list of components."
            },
            {
              "tip": "Do not jump to a multi-agent architecture. Start with one model call or a fixed workflow and add autonomy only where the steps cannot be known in advance. Interviewers often treat early complexity as a red flag."
            },
            {
              "key": "In both rounds, build the simplest working version, measure it on a small eval, and let the failures choose your next step."
            }
          ]
        },
        {
          "kind": "read",
          "title": "AI engineer interview questions",
          "url": "https://www.aced.io/blog/ai-engineer-interview-questions",
          "source": "Aced (formerly Exponent)",
          "minutes": 60,
          "res": 3,
          "why": "Read the whole article. It groups real questions into LLM concepts, serving and inference, RAG and agent design, evaluation, practical coding and behavioral. For each category, pick two questions and answer them out loud with the five-part shape before reading on. Note its advice on using an AI assistant as a fast pair, not an oracle."
        },
        {
          "kind": "video",
          "title": "[1hr Talk] Intro to Large Language Models",
          "youtubeId": "zjkBMFhNj_g",
          "channel": "Andrej Karpathy",
          "minutes": 60,
          "why": "A clear refresher on how LLMs are trained and used, with a section on security risks such as jailbreaks and prompt injection. It is from late 2023, so the specific models are dated, but the explanations are the plain-language versions interviewers like to hear. Optional if the fundamentals lesson felt easy."
        },
        {
          "kind": "read",
          "title": "Machine Learning Interviews",
          "url": "https://huyenchip.com/ml-interviews-book/",
          "source": "Chip Huyen",
          "minutes": 120,
          "res": 2,
          "why": "Read Part I, chapters 1 to 3: the kinds of ML roles, how the interview process works, and what to do after an offer. The question chapters in Part II lean towards classic ML engineering. Optional, for depth: skim the ML workflows chapter if you are also applying to ML engineer roles."
        },
        {
          "kind": "read",
          "title": "AI Engineering Reading List",
          "url": "https://www.latent.space/p/2025-papers",
          "source": "Latent Space",
          "minutes": 120,
          "res": 6,
          "why": "Optional, for depth. A list of the papers interviewers expect you to have heard of, in sections from frontier LLMs and evals to RAG, agents and fine-tuning. Do not read them all. Read the summary for each paper in the RAG, agents, and benchmarks and evals sections so you can say what each one is about in a sentence."
        },
        {
          "kind": "practice",
          "ex": 3,
          "title": "Answer every question in the bank out loud",
          "brief": "Go through the whole question bank on the Interview practice page, answering each question out loud before reading the model answer.",
          "steps": [
            "Open the question bank on the Interview practice page and start with the LLM fundamentals group.",
            "For each question, start a two-minute timer and answer out loud using the five-part shape: definition, mechanism, trade-off, your own example, how you would measure it.",
            "Record yourself on your phone for at least the first ten questions and listen back once.",
            "Read the model answer and mark the question green (you covered the key points), amber (partly) or red (missed or wrong).",
            "Finish all six groups, then repeat every red and amber question two days later until it turns green."
          ],
          "check": [
            {
              "q": "The bank's answer to “When would you fine-tune instead of prompting?” rules out one use of fine-tuning. Which?",
              "options": [
                "Getting a consistent output format",
                "Teaching the model new company facts",
                "Moving a narrow task to a small model",
                "Shortening a prompt that grew too long"
              ],
              "answer": 1,
              "explain": "The answer lists format, cost, latency and prompt length as good reasons and says fine-tuning is not for new facts; that is what retrieval is for."
            },
            {
              "q": "According to the bank's prompt-caching answer, how should you order a prompt to get cache hits?",
              "options": [
                "Stable content first, per-request content such as the question last",
                "The user question first, so the model focuses on it from the start",
                "Sections in alphabetical order, so the order stays the same each time",
                "Any order works, since caching matches repeated tokens anywhere"
              ],
              "answer": 0,
              "explain": "Caching reuses an exact token prefix. Tools, the system prompt and fixed documents come first; anything that changes per request, such as a timestamp or the question, must go after them, or it invalidates everything that follows."
            },
            {
              "q": "The bank asks you to estimate GPU memory for serving an 8B model with a 32k context. Roughly how much do the 16-bit weights take?",
              "options": [
                "About 4 GB",
                "About 64 GB",
                "About 16 GB",
                "About 1 GB"
              ],
              "answer": 2,
              "explain": "Eight billion parameters at two bytes each is about 16 GB. About 4 to 5 GB is the 4-bit figure; the KV cache for one 32k sequence adds roughly another 4 GB for a Llama-3-8B shape."
            }
          ]
        }
      ],
      "quiz": [
        {
          "q": "An interviewer asks “what is an embedding?” Which answer is most likely to score well?",
          "options": [
            "“A vector representation of text used in RAG, stored in a vector database and searched by similarity.”",
            "“A vector where similar texts sit close; it can miss exact terms, so I measured retrieval with recall.”",
            "“An idea that began with word2vec in 2013, then moved to GloVe, BERT and today's embedding models.”",
            "“It's how the model understands meaning, and it's the reason why modern AI applications work so well.”"
          ],
          "answer": 1,
          "explain": "The strong answer covers definition, mechanism, trade-off and evidence from your own work. The bare definition is correct but gives no sign of judgment, the history is off target, and the vague answer is a slogan."
        },
        {
          "q": "In a design discussion, your RAG system's answers cite the wrong section of a manual. What do you say you would check first?",
          "options": [
            "Switch to a larger generation model that follows citations better",
            "Raise the temperature so the model explores more of the sources",
            "Check whether the right section was retrieved for those questions",
            "Fine-tune the model on the manual so it learns the section layout"
          ],
          "answer": 2,
          "explain": "Wrong citations usually start with retrieval: look at the retrieved chunks, because if the right one never reaches the model, no generator can cite it. Check that before changing the model. Temperature does not choose sources, and fine-tuning is the wrong tool for knowledge."
        },
        {
          "q": "You are asked about a vector database you have never used. What is the best response?",
          "options": [
            "Say you have not used it, then compare it on filtering and cost",
            "Describe its likely features with confidence, based on its name",
            "Change the subject to a vector database that you know very well",
            "Say you would rather not discuss tools you have not used yourself"
          ],
          "answer": 0,
          "explain": "Honest reasoning from what you know, such as how you would compare filtering, hybrid search and operations cost, is exactly what the depth ladder tests. Bluffing is exposed by the next question, and refusing to reason gives the interviewer nothing to score."
        },
        {
          "q": "A company wants its assistant to answer questions about internal policies that change every week. Which approach do you propose first?",
          "options": [
            "Fine-tune a model on the updated policies at the end of each week",
            "Paste all of the policies into each prompt, so nothing is missed",
            "Train a small model from scratch on the company's internal data",
            "Retrieval over the current policies, with citations and an eval set"
          ],
          "answer": 3,
          "explain": "Changing knowledge is a retrieval problem. Weekly fine-tuning is slow, costly and still unreliable for facts. Stuffing everything into the context gets expensive and less reliable as the documents grow, and training from scratch is far out of scope."
        },
        {
          "q": "Thirty minutes into a 75-minute live build, your extraction works on the one example you tried. What is your next move?",
          "options": [
            "Add a second LLM provider so the demo survives an outage",
            "Run it on your written test cases and see which ones fail",
            "Refactor the code into classes before adding more features",
            "Start on a simple web interface so the demo is easy to follow"
          ],
          "answer": 1,
          "explain": "One passing example tells you almost nothing. A small eval of five to ten cases shows where it fails and gives you a before and after score to report. Extra providers, refactors and interfaces do not improve or prove quality."
        },
        {
          "q": "An AI system design round opens with “design a meeting summariser that creates tasks in our tracker.” What do you do in the first few minutes?",
          "options": [
            "Draw a multi-agent design with a planner, a critic and a summariser",
            "Name the model you would fine-tune and the training data you need",
            "Clarify the users, the volume and what a good summary looks like",
            "Start with the database schema for meetings, tasks and the tracker"
          ],
          "answer": 2,
          "explain": "Requirements and numbers come first: users, inputs, what counts as a correct task, volume, latency and budget decide the architecture. Jumping to a complex multi-agent design, a fine-tune or a schema before knowing the job reads as poor judgment."
        },
        {
          "q": "Your interviewer asks when you would not use an LLM. Which example shows the best judgment?",
          "options": [
            "Checking that an email address is well formed",
            "Summarising long calls with customers",
            "Answering open questions over many documents",
            "Drafting replies to varied support emails"
          ],
          "answer": 0,
          "explain": "A deterministic rule beats an LLM when the task is precise and cheap to code, and a simple format check is predictable. The other three are open-ended language tasks where LLMs add real value."
        }
      ]
    },
    {
      "id": "c3",
      "title": "Take-homes and project deep dives",
      "summary": "Scope and timebox a take-home, prove it works with a small eval, write a README with trade-offs, and talk about your projects with context, decisions and numbers.",
      "topics": [
        2,
        3
      ],
      "outcomes": [
        "Plan a timeboxed take-home that ships a working baseline, an eval and one measured improvement",
        "Write a take-home README with results, trade-offs, failures and next steps",
        "Run a project deep dive with context, decisions, numbers and what you would change"
      ],
      "steps": [
        {
          "kind": "lesson",
          "title": "Take-home strategy: scope and timebox",
          "minutes": 6,
          "body": [
            {
              "p": "A take-home is the closest an interview gets to real work. You get a brief, some data, and a time limit, from a few hours to a week. Reviewers then read your code and README, and often discuss it with you in a follow-up call. Most candidates fail take-homes not because the code is bad but because they build the wrong thing, or too much of it."
            },
            {
              "h": "Read the brief like a spec"
            },
            {
              "p": "Read it twice. Write down, in your own words, what you must deliver and how it will be judged. Look for the hidden grading criteria. If the brief says “report recall at five and faithfulness”, the metrics are not optional extras; they are the point. If you are allowed to ask questions, ask one or two short ones early, such as which language they prefer or whether you can use a paid API."
            },
            {
              "h": "Plan the time before you code"
            },
            {
              "p": "Here is a worked plan for a four-hour brief: build a classifier and router for 200 labelled support tickets."
            },
            {
              "ul": [
                "20 minutes: read the data, look at twenty tickets by hand, write the plan.",
                "70 minutes: the simplest end-to-end baseline. One prompt with the label list, structured output, run on all tickets.",
                "40 minutes: the eval. Precision and recall per class, a confusion table, cost per thousand tickets.",
                "50 minutes: error analysis and one improvement. Read the misclassified tickets, find the most common failure, fix it, re-run.",
                "40 minutes: README, cleanup, a one-command run, a test or two.",
                "20 minutes: buffer, because something always breaks."
              ]
            },
            {
              "p": "Notice that the baseline is done by the halfway mark. A finished simple system with numbers beats an unfinished clever one every time."
            },
            {
              "h": "Cut scope on purpose, and say so"
            },
            {
              "p": "You will not have time for everything. Decide what to leave out and write it down: no web interface, no deployment, a single model, no caching. Reviewers do not penalise deliberate cuts that you explain. They do penalise missing pieces that look like you ran out of time without noticing."
            },
            {
              "h": "Respect the timebox"
            },
            {
              "p": "If the brief says four hours, aim for four hours and state how long you spent. Spending twenty hours on a four-hour brief is common, and it backfires: reviewers calibrate on the stated time, and the follow-up call will expose it. If you go over, say so honestly and say what you did with the extra time."
            },
            {
              "tip": "Avoid frameworks you cannot explain. If a reviewer asks why you used a heavy orchestration library for a single prompt, “the tutorial used it” is a weak answer. Plain SDK calls are easy to defend."
            },
            {
              "key": "Ship a simple end-to-end baseline by the halfway mark, measure it, improve one thing, and write down what you cut."
            }
          ]
        },
        {
          "kind": "lesson",
          "title": "Evals and the README that wins the take-home",
          "minutes": 6,
          "body": [
            {
              "p": "The single biggest differentiator in AI take-homes is an eval set with numbers. Most candidates submit something that works on a few examples. The candidate who submits a small eval, a score, and an analysis of what fails looks like someone who has shipped AI features before."
            },
            {
              "h": "A small eval is enough"
            },
            {
              "p": "Twenty well-chosen cases beat two hundred random ones. Mix typical inputs with the hard ones you found while reading the data: ambiguous tickets, long documents, missing fields. Use code checks where you can, such as exact match on extracted fields or label accuracy. If you use an LLM judge for something fuzzy like faithfulness, say how you checked it agrees with your own judgment on a sample."
            },
            {
              "h": "Error analysis turns numbers into insight"
            },
            {
              "p": "After the score, show three real failures: the input, what the system produced, what it should have produced, and why you think it failed. Then say what you would fix next. This shows you understand your system, not just that you ran it."
            },
            {
              "h": "A README structure that works"
            },
            {
              "ol": [
                "**One sentence** on what it does.",
                "**How to run it** with one command, plus what keys or setup it needs.",
                "**Results**: a small table with your metrics, cost and latency.",
                "**Design and trade-offs**: the approach, the alternatives you considered, and why you chose this one.",
                "**Failures and next steps**: the error analysis and what you would do with more time.",
                "**Scope and time spent**: what you cut on purpose and how long you worked."
              ]
            },
            {
              "code": "| Version                     | Accuracy | Macro F1 | Cost / 1k tickets | p50 latency |\n|-----------------------------|----------|----------|-------------------|-------------|\n| Baseline prompt             |   ...    |   ...    |       ...         |     ...     |\n| + 3 examples per hard class |   ...    |   ...    |       ...         |     ...     |",
              "lang": "text"
            },
            {
              "p": "The table compares the baseline with your one improvement. That before and after row is the most persuasive thing in the whole submission, because it proves a decision with data."
            },
            {
              "h": "Make it easy to run"
            },
            {
              "p": "Reviewers may not have your API key and will not spend long debugging your setup. Provide an example environment file with placeholder values, a requirements file or lock file, and if possible cached model outputs so they can see results without paying for calls. Never commit a real key. Add a couple of tests for the parts that are pure code, such as parsing and scoring."
            },
            {
              "tip": "Do not hide failures to make the numbers look better. Reviewers trust a 72% score with honest error analysis far more than a 98% score on five hand-picked examples."
            },
            {
              "key": "An eval set, a before-and-after table and three analysed failures turn a working demo into evidence of engineering judgment."
            }
          ]
        },
        {
          "kind": "lesson",
          "title": "Project deep dives: context, decisions, numbers, changes",
          "minutes": 6,
          "body": [
            {
              "p": "In a deep dive, the interviewer picks one of your projects and goes as deep as it goes. They are checking two things: that you really built it, and that you made sensible decisions for sensible reasons. Every number and design choice in your README is fair game."
            },
            {
              "h": "The four parts of a good walkthrough"
            },
            {
              "ol": [
                "**Context.** Who it is for, what problem it solves, and the constraints: budget, latency, data, time.",
                "**Decisions.** The two or three choices that mattered, the alternatives you considered and why you chose as you did.",
                "**Numbers.** Quality on your eval set, latency, cost per request, and usage if it has real users.",
                "**What you would change.** Specific, honest, and grounded in what you learned."
              ]
            },
            {
              "h": "A worked example"
            },
            {
              "p": "Say you walk through Ask-the-Docs, your RAG project. Context: a Q&A tool over a library's documentation, aimed at developers who need exact API answers. Decision one: hybrid search, because pure embedding search missed questions with exact function names; you saw it in error analysis. Decision two: a cross-encoder reranker, kept because it raised recall at five on your eval set, at the cost of extra latency per query. Numbers: recall at five and faithfulness on your question set, before and after each change, plus cost per query. What you would change: your eval set was written mostly by you, so you would collect real user questions, because your synthetic ones were easier than real ones."
            },
            {
              "p": "Notice that each decision has a reason that came from evidence. That is the pattern interviewers listen for."
            },
            {
              "h": "Prepare for the follow-up questions"
            },
            {
              "ul": [
                "Why this database, model or framework, and what would make you switch?",
                "How did you build the eval set, and how do you know it is representative?",
                "What broke, and how did you find it?",
                "What happens at a hundred times the traffic or data?",
                "What would you do differently if you started again?"
              ]
            },
            {
              "p": "Write a one-page prep sheet for each flagship project with these answers and every number in its README. Read it the morning of the interview."
            },
            {
              "h": "Numbers you are not sure of"
            },
            {
              "p": "Never invent a number. If you do not remember exactly, give an approximate figure and say how you measured it: about 80 percent recall at five on 50 questions I wrote. If you never measured something, say so and explain how you would. Interviewers forgive missing measurements far more readily than made-up ones."
            },
            {
              "tip": "Practise a two-minute version and a ten-minute version of each project. Start with the two-minute one and let the interviewer choose where to go deeper."
            },
            {
              "key": "Walk through context, decisions with their reasons, measured numbers and what you would change, and never invent a number."
            }
          ]
        },
        {
          "kind": "video",
          "title": "LLM Evals: Common Mistakes",
          "youtubeId": "GL0XhAj5LPE",
          "channel": "Hamel Husain",
          "minutes": 28,
          "why": "Hamel Husain on the eval mistakes teams make most often, including leaning on generic off-the-shelf metrics and fuzzy rating scales instead of binary pass or fail judgments. The same mistakes are what reviewers spot in take-homes, so watch before your first timed one."
        },
        {
          "kind": "practice",
          "ex": 0,
          "title": "Do two timed take-homes from the practice briefs",
          "brief": "Pick two different briefs from the take-home practice list on the Interview practice page and complete each one inside its timebox, with an eval and a README.",
          "steps": [
            "Open the Interview practice page and pick two briefs of different kinds, for example the 50-doc Q&A service and the support-ticket classifier.",
            "Before coding, write a time plan for the brief's stated hours, with the baseline finished by the halfway mark.",
            "Start a timer. Build the baseline, the eval with the metrics the brief asks for, and one improvement driven by error analysis.",
            "Write the README: one sentence, run command, results table, trade-offs, three failures, next steps, scope cuts and time spent.",
            "Stop when the timer ends. Then review your submission against the take-home checks on the same page and write down three things to do better on the second one."
          ],
          "check": [
            {
              "q": "The support-ticket brief asks you to report precision and recall per class. What else does it ask for?",
              "options": [
                "A fine-tuned classifier",
                "A deployed web interface",
                "Faithfulness scoring",
                "Cost per 1,000 tickets"
              ],
              "answer": 3,
              "explain": "The brief asks for precision and recall per class and cost per 1,000 tickets. Faithfulness belongs to the RAG brief, and none of the briefs require deployment or fine-tuning."
            },
            {
              "q": "Your timer ends and your improvement is half finished. What do you do?",
              "options": [
                "Keep going until it works, and leave the extra time out of the README",
                "Report the baseline, and describe the improvement as a next step",
                "Submit the unfinished improvement in place of the working baseline",
                "Take out the eval so that the incomplete work is less visible"
              ],
              "answer": 1,
              "explain": "Stopping on time and saying what is next, with what you expect it to fix, is what reviewers want. Hiding extra time is exposed in the follow-up call, swapping a working baseline for unfinished code loses what you had, and removing the eval throws away the strongest part of the submission."
            }
          ]
        }
      ],
      "quiz": [
        {
          "q": "Three hours into a four-hour RAG take-home, your baseline works but you have no eval yet. You have an idea for a reranker. What do you do with the last hour?",
          "options": [
            "Build the reranker, since reviewers reward advanced techniques",
            "Polish the code style and add type hints to the main modules",
            "Build and run a small eval, and list the reranker as a next step",
            "Add a chat interface so that the demo looks complete to reviewers"
          ],
          "answer": 2,
          "explain": "Without an eval you cannot show the baseline works, let alone that a reranker helps. A small eval with an analysis of a few failures is the biggest differentiator; the reranker becomes a well-argued next step."
        },
        {
          "q": "Which piece of evidence most convincingly supports a design choice in your take-home README?",
          "options": [
            "A link to a popular blog post on the technique",
            "A before-and-after score on your own eval set",
            "A note that the technique is an industry standard",
            "A list of the other techniques that you considered"
          ],
          "answer": 1,
          "explain": "A measured difference on your data proves the choice helped in this case. Popularity and lists of alternatives show awareness but not that the choice worked here."
        },
        {
          "q": "You spent nine hours on a brief that said four. What should the README say?",
          "options": [
            "The real time, and what the extra hours went into",
            "Nothing about time, unless the reviewers ask for it",
            "Four hours, so that it matches the brief's limit",
            "An apology for the code quality and the late changes"
          ],
          "answer": 0,
          "explain": "Reviewers calibrate on stated time and often ask in the follow-up call. Honesty with a clear account is fine; a false claim is a serious integrity problem if discovered, and leaving it out or apologising for something else does not tell them what happened."
        },
        {
          "q": "In a deep dive you are asked “why pgvector instead of a dedicated vector database?” Which answer is strongest?",
          "options": [
            "“It was in the tutorial I followed, and it worked well enough that I kept it for the project.”",
            "“Dedicated vector databases are slower and cost more, so I don't use them in my projects.”",
            "“It's the most popular choice at the moment, so it's easy to find examples and support.”",
            "“Our data was already in Postgres and small. At a much larger scale I would reconsider.”"
          ],
          "answer": 3,
          "explain": "The strong answer gives the constraint-based reason, one simpler system to run, and what would change the decision. Sweeping claims, popularity and tutorial-driven choices signal that no real decision was made."
        },
        {
          "q": "The interviewer asks for your system's p95 latency and you do not remember the exact figure. What do you do?",
          "options": [
            "Give a precise-sounding number, so that you seem well prepared",
            "Give an approximate figure, and say how and when you measured it",
            "Say that latency was not an important concern for this project",
            "Say you don't remember, and offer to talk about accuracy instead"
          ],
          "answer": 1,
          "explain": "An honest approximation with its source keeps trust; if you can't even approximate, say you would check. An invented precise number is easy to expose with one follow-up question and damages everything else you said, and dodging the question leaves a gap the interviewer will notice."
        },
        {
          "q": "Asked “what would you change?”, which answer is best?",
          "options": [
            "“Nothing major. I'm happy with how it turned out, and the users seemed to like it as well.”",
            "“I'd rewrite the backend in Rust, because it's faster and more modern than Python.”",
            "“My eval questions were easier than real ones, so I'd collect user questions and re-measure.”",
            "“I'd add agents and a newer model, because the field has moved on a lot since then.”"
          ],
          "answer": 2,
          "explain": "A specific change grounded in something you learned shows reflection and judgment. “Nothing” suggests you did not look closely, and the other two are changes without reasons."
        },
        {
          "q": "Your take-home calls a paid API. How do you make it easy for reviewers to run?",
          "options": [
            "Commit a working API key with a low limit, so it runs out of the box",
            "Provide an example environment file, setup steps and cached outputs",
            "Ask reviewers to email you for a key when they are ready to run it",
            "Replace the API calls with hard-coded answers, so no key is needed"
          ],
          "answer": 1,
          "explain": "An example environment file plus cached results lets reviewers see your work quickly and safely, without new calls. Committing a key is a security mistake even with a limit, emailing for a key slows reviewers down, and hard-coded answers defeat the purpose."
        }
      ]
    },
    {
      "id": "c4",
      "title": "Behavioral interviews and STAR stories",
      "summary": "Turn your experience into a bank of short, specific STAR(R) stories with numbers, and deliver them well under follow-up questions.",
      "topics": [
        4
      ],
      "outcomes": [
        "Tell a STAR(R) story in two to three minutes with your actions and a measured result at the centre",
        "Build a story bank that covers ownership, ambiguity, conflict, failure and AI-specific situations",
        "Handle follow-up questions without blaming others or inventing details"
      ],
      "steps": [
        {
          "kind": "lesson",
          "title": "STAR(R): the shape interviewers score",
          "minutes": 6,
          "body": [
            {
              "p": "Behavioral questions start with “tell me about a time when…”. They assume that how you acted before predicts how you will act again. The interviewer usually has a rubric with signals such as ownership, judgment under ambiguity, collaboration, and learning from mistakes. Your story needs to give them evidence for those signals, quickly."
            },
            {
              "h": "The shape"
            },
            {
              "ul": [
                "**Situation**: the context, in two or three sentences.",
                "**Task**: what you were responsible for, and why it was hard.",
                "**Action**: what you did, step by step, and why. This is the core.",
                "**Result**: what happened, with a number if you have one.",
                "**Reflection**: what you learned or would do differently. This extra R signals maturity and is what separates good answers from great ones."
              ]
            },
            {
              "p": "Proportions matter. Spend about a fifth of the time on situation and task, more than half on actions, and the rest on result and reflection. The whole story should take two to three minutes."
            },
            {
              "h": "A worked example: an eval result that changed your mind"
            },
            {
              "p": "Situation: on my document extraction project, I believed a larger model would fix our accuracy problems on invoices. Task: I had a week to raise field accuracy enough for a demo to a pilot user. Action: before switching models, I built a labelled set of 40 invoices and ran error analysis. I grouped the failures and found that most were dates and totals on scanned invoices, where the text extraction step was garbling the numbers before the model ever saw them. So I fixed the PDF-to-text step and added a validation rule that totals must equal the sum of line items, with a retry when they did not. I kept the smaller model. Result: field accuracy on the labelled set went up substantially, and cost per document stayed the same instead of rising with a bigger model. Reflection: I now run error analysis before choosing a fix, because my first guess about the cause was wrong."
            },
            {
              "p": "Notice what makes it work. It is about one decision. The actions are specific and in the first person. The result is measured. In your own version, say the real before and after numbers. The reflection shows a lasting change in how you work."
            },
            {
              "h": "“I” versus “we”"
            },
            {
              "p": "Most real work is done in teams, but the interviewer is hiring you. Say “we” for the team's context and “I” for your actions. If the interviewer cannot tell what you personally did, they cannot give you credit for it."
            },
            {
              "tip": "Numbers make stories believable. Accuracy, latency, cost, hours saved, users, tickets. If you have no exact figure, use a concrete proxy, such as “cut manual review from every document to one in five”. Never invent one."
            },
            {
              "key": "Keep situation short, make your own actions the centre, end with a measured result and what you learned."
            }
          ]
        },
        {
          "kind": "lesson",
          "title": "Building an eight-story bank",
          "minutes": 6,
          "body": [
            {
              "p": "You cannot improvise good stories under pressure. You prepare a bank of stories in advance, then pick and adapt the right one for each question. Eight well-prepared stories can answer almost any behavioral question, because each story usually covers more than one theme."
            },
            {
              "h": "The themes to cover"
            },
            {
              "ol": [
                "**Ownership**: you took responsibility for something nobody asked you to fix.",
                "**Ambiguity**: you made progress when the goal or the data was unclear.",
                "**Conflict or disagreement**: you disagreed with someone and resolved it.",
                "**Failure**: something went wrong and it was at least partly your fault.",
                "**A hard technical problem**: a tricky bug or a system that would not behave.",
                "**A trade-off under constraints**: you chose between speed, quality and cost.",
                "**Evidence that changed your mind**: an eval result or user feedback that overturned your plan.",
                "**Learning fast or helping others**: you picked up something new quickly, or helped a teammate or user succeed."
              ]
            },
            {
              "p": "The last three matter especially for AI roles. AI engineering is full of uncertain results, and interviewers want to see that you measure, accept evidence, and change course."
            },
            {
              "h": "Where stories come from"
            },
            {
              "p": "If you are changing careers, your stories do not all need to come from AI jobs. A conflict with a colleague in a previous job, a failure in a school project, ownership in a volunteer role: all count. The projects you built in this track are a rich source for the technical and evidence stories. Aim for at least two stories from your own AI projects."
            },
            {
              "h": "Make a story map"
            },
            {
              "p": "Write each story as five or six bullet points, not a script. Scripts sound memorised, and you will freeze if you lose your place. Then build a simple table: stories down the side, themes across the top, and a tick where a story fits. If a theme has no tick, find a story for it. If one story covers four themes, keep it for the question where it fits best and use others elsewhere, so you do not tell the same story twice in one loop."
            },
            {
              "h": "Three questions you will almost always get"
            },
            {
              "ul": [
                "**Tell me about yourself.** A 90-second story: where you come from, why you moved into applied AI, what you have built, and why this role. End on the role, not your childhood.",
                "**Tell me about a project you are proud of.** Your flagship project, told as a story with a decision and a result.",
                "**Tell me about a conflict.** Show that you understood the other person's view and resolved it with evidence or a compromise."
              ]
            },
            {
              "p": "Also read the company's values or principles before each loop. Many companies score directly against them. Pick which of your stories best show each value."
            },
            {
              "tip": "Do not pick a fake failure such as “I work too hard.” Interviewers have heard it many times, and it reads as evasion. Pick a real mistake with real consequences that you fixed and learned from."
            },
            {
              "key": "Prepare eight bullet-point stories covering the core themes, map them to questions, and adapt rather than recite."
            }
          ]
        },
        {
          "kind": "lesson",
          "title": "Delivering stories under follow-up questions",
          "minutes": 5,
          "body": [
            {
              "p": "The first telling of a story is only the start. Good interviewers ask follow-up questions to test whether the story is real and how deeply you thought about it. Your preparation should include the follow-ups."
            },
            {
              "h": "Follow-ups to expect"
            },
            {
              "ul": [
                "What exactly did you do, as opposed to the team?",
                "What did the other person think, and why?",
                "How did you measure the result?",
                "What would you do differently?",
                "What happened afterwards?"
              ]
            },
            {
              "p": "For each story, have one or two sentences ready for each of these. If your story is real, the details are easy. If you have polished it beyond the truth, follow-ups expose that quickly."
            },
            {
              "h": "Red flags interviewers watch for"
            },
            {
              "ul": [
                "**Blaming others.** Even when someone else made the mistake, focus on what you did and what you learned.",
                "**No real failure.** Stories where everything went well show little self-awareness.",
                "**Vague results.** “It went well” gives the interviewer nothing to write down.",
                "**Rambling.** Five minutes of context before any action loses the interviewer.",
                "**Badmouthing a past employer.** It makes the interviewer wonder what you will say about them."
              ]
            },
            {
              "h": "When you have no matching story"
            },
            {
              "p": "Sometimes a question does not fit any story you prepared. Do not freeze and do not make one up. Pause, pick the nearest story, and say how it connects: “I haven't had exactly that, but the closest was when…”. Interviewers accept that. A short pause to think is also fine; ask for a moment."
            },
            {
              "h": "Practise out loud"
            },
            {
              "p": "Say each story out loud, timed, and record it. Listen for the minute where you are still explaining context. Cut it. Most first drafts take four or five minutes; the target is two to three. Then practise with a friend, a peer, or an AI interviewer who asks follow-ups. Telling a story to a person is different from rehearsing it alone."
            },
            {
              "h": "Values questions at AI companies"
            },
            {
              "p": "AI labs and many AI-native companies add questions about values and safety: why you want to work on AI, how you think about its risks, a time you raised a concern about something you were building. Answer these with real stories too, not opinions alone. A story about adding a human approval step to an agent, or pushing back on shipping a feature before it was evaluated, says more than a general statement about responsible AI."
            },
            {
              "tip": "End the story clearly. Say the result and the reflection, then stop. Trailing off with “so, yeah” makes a good story sound unfinished."
            },
            {
              "key": "Prepare the follow-ups, avoid blame and vagueness, and practise out loud until each story fits in two to three minutes."
            }
          ]
        },
        {
          "kind": "read",
          "title": "Behavioral interviews: how to prepare",
          "url": "https://www.techinterviewhandbook.org/behavioral-interview/",
          "source": "Tech Interview Handbook",
          "minutes": 60,
          "res": 8,
          "why": "Read the whole page. Focus on the STAR(R) worked example for a conflict question, the “big three” questions it says to prepare first, and its seven-step prep plan. Use the plan as your checklist for the two practice exercises below."
        },
        {
          "kind": "video",
          "title": "The best stories to tell in behavioral interviews: Creating a story bank",
          "youtubeId": "p8JTbk5UoFM",
          "channel": "Aced (formerly Exponent)",
          "minutes": 4,
          "why": "A short explanation of why you prepare a story bank in advance and how to connect past work to the role you are applying for. Watch it right before you start writing your stories."
        },
        {
          "kind": "practice",
          "ex": 5,
          "title": "Write five STAR stories with numbers",
          "brief": "Write five STAR(R) stories with measured results, at least two of them from your sprint projects: a hard bug, a trade-off, or an eval result that changed your mind.",
          "steps": [
            "List ten candidate situations from your projects, jobs and studies. Mark the ones with a clear action by you and a measurable result.",
            "Pick five, including at least two from your sprint projects, so that together they cover ownership, ambiguity, conflict and failure.",
            "Write each as five or six bullet points: situation, task, three or four actions, result with a number, reflection.",
            "Say each story out loud with a timer and record it. Cut until each fits in two to three minutes.",
            "Write one-line answers to three follow-ups for each story: what you personally did, how you measured, what you would change."
          ],
          "check": [
            {
              "q": "Your first recording of a story runs four and a half minutes. Where is the time most likely to be wasted, and what do you cut?",
              "options": [
                "The actions; cut them to one or two sentences",
                "The reflection; drop it from the story entirely",
                "The result; leave out the numbers and the impact",
                "The background; cut it to two or three sentences"
              ],
              "answer": 3,
              "explain": "First drafts almost always over-explain context. Actions are the core of the score, and the result and reflection are short but carry the evidence and the seniority signal."
            },
            {
              "q": "One of your sprint stories has no exact number for the result. What is the right fix?",
              "options": [
                "Estimate a believable percentage and present it as the measured result",
                "Use a real proxy, such as the share of documents still checked by hand",
                "Drop the result section and spend the extra time on your actions",
                "Replace the story with one from a colleague's project that has numbers"
              ],
              "answer": 1,
              "explain": "A real proxy you can stand behind keeps the story concrete and honest; if there is none, say what you would have measured. An invented number fails under follow-up questions, a story without a result loses its evidence, and borrowing someone else's work is dishonest."
            }
          ]
        },
        {
          "kind": "practice",
          "ex": 2,
          "title": "Write eight STAR stories with numbers",
          "brief": "Build a full bank of eight STAR(R) stories with measured results that covers every theme in the story-bank lesson. If you already wrote five, extend them to eight.",
          "steps": [
            "Draw a story map: your stories down the side, the eight themes across the top.",
            "Fill the gaps until every theme has at least one story and no story is stretched across more than three themes.",
            "Write each new story as bullet points with a number in the result and a one-line reflection.",
            "Write a 90-second “tell me about yourself” that ends on why you want this kind of role.",
            "Practise all eight out loud with a peer or an AI interviewer who asks follow-ups, and fix the two weakest stories."
          ],
          "check": [
            {
              "q": "Your story map shows one story ticking ownership, ambiguity, trade-off and conflict. What do you do?",
              "options": [
                "Use it for each of those questions, since it is your strongest story",
                "Delete it, because a story that covers four themes is too broad",
                "Use it for its strongest theme and find other stories for the rest",
                "Split it into four shorter stories and change the details in each"
              ],
              "answer": 2,
              "explain": "Interviewers in the same loop compare notes; telling one story four times looks thin, and changing details to make new stories is dishonest. Use it where it is strongest and cover the other themes with other real stories."
            },
            {
              "q": "Your “tell me about yourself” runs three minutes and starts in secondary school. What is the fix?",
              "options": [
                "Cut it to 90 seconds: background, move into AI, work and this role",
                "Keep the length, since more detail shows more of your personality",
                "Replace it with a list of your technical skills and certificates",
                "Walk through your CV in order, so that the interviewer can follow"
              ],
              "answer": 0,
              "explain": "The answer should be a short story that covers what you have built and ends on why this role. Long histories, skill lists and a CV read aloud do not tell the interviewer why you are a fit."
            }
          ]
        }
      ],
      "quiz": [
        {
          "q": "Your story spends two minutes on context and thirty seconds on what you did. What is the problem?",
          "options": [
            "Nothing; the context helps the interviewer understand the stakes",
            "It needs more about what the other people on the team were doing",
            "The proportions are reversed; your actions should take most of it",
            "The order is wrong; it should open with the result and then go back"
          ],
          "answer": 2,
          "explain": "Interviewers score your actions, so they should take most of the time. A long setup uses up the time and attention you need for the evidence."
        },
        {
          "q": "Asked about a failure, which answer is strongest?",
          "options": [
            "A real mistake of yours, how you fixed it and the habit you changed",
            "A habit of working too hard and sometimes forgetting to take breaks",
            "A project that failed because another team missed its deadline twice",
            "An honest statement that you can't think of a significant failure"
          ],
          "answer": 0,
          "explain": "A real failure with its consequences, ownership and a lasting change shows self-awareness. The fake weakness reads as evasive, blaming another team shows no ownership, and no failure at all suggests low self-awareness."
        },
        {
          "q": "Your best story is a team project. How do you tell it?",
          "options": [
            "Say “we” throughout, so that you come across as modest",
            "Present the whole project as your own work, to keep it simple",
            "Pick a weaker solo project, so that your role is clear",
            "Use “we” for the context and “I” for your own actions"
          ],
          "answer": 3,
          "explain": "The interviewer needs to know what you did. All “we” hides your contribution; claiming everything is dishonest and gets exposed by follow-up questions; and dropping your best story is unnecessary when clear wording solves the problem."
        },
        {
          "q": "You are asked about leading a team, and you have never formally led one. What do you do?",
          "options": [
            "Present a past project as if you had been its formal team lead",
            "Say so, then tell a story of driving a decision without authority",
            "Say the question does not apply to you and ask for another one",
            "Describe a leader you admire and what you have learned from them"
          ],
          "answer": 1,
          "explain": "Naming the gap and bridging to a real, related story is honest and still gives evidence. Inventing a role fails under follow-up, skipping the question gives nothing to score, and a story about someone else says little about you."
        },
        {
          "q": "In a conflict story, what does the interviewer most want to hear?",
          "options": [
            "That you were right, and the other person admitted it in the end",
            "That you escalated quickly, so your manager could make the decision",
            "That you understood their view and resolved it using evidence",
            "That you let the disagreement go, to keep the peace in the team"
          ],
          "answer": 2,
          "explain": "The signal is mature collaboration: empathy, evidence or a compromise, and a working relationship that survives. “I was right” sounds combative, fast escalation suggests you cannot resolve things yourself, and avoidance shows no resolution at all."
        },
        {
          "q": "Why add a Reflection to the end of STAR?",
          "options": [
            "It shows what you learned and how you work differently",
            "It makes the story longer, which shows care and effort",
            "It lets you explain which circumstances were to blame",
            "It stands in for a result when you did not measure one"
          ],
          "answer": 0,
          "explain": "Reflection turns a story about the past into evidence about how you will work in future, which signals growth and seniority. It complements the result; it does not replace it, and it is not a place to shift blame."
        },
        {
          "q": "For an applied AI role, which story is most valuable to have in your bank?",
          "options": [
            "A time you used the newest model in the week that it came out",
            "A time an eval result overturned your plan and you changed course",
            "A time you finished a long online course faster than expected",
            "A time you wrote a very long prompt that handled many edge cases"
          ],
          "answer": 1,
          "explain": "AI work is uncertain, so interviewers look for people who measure and accept evidence, whether from evals or from users. Early adoption, courses and long prompts say little about judgment."
        }
      ]
    },
    {
      "id": "c5",
      "title": "Portfolio, demo videos and writing in public",
      "summary": "Make your work easy to judge in two minutes: three flagship projects with demos, eval tables and diagrams, a few published write-ups, and one merged open-source contribution.",
      "topics": [
        5
      ],
      "outcomes": [
        "Choose three flagship projects and give each a README a recruiter understands in two minutes",
        "Script and record a two-minute demo video",
        "Publish a project write-up with numbers and make a first open-source contribution"
      ],
      "steps": [
        {
          "kind": "lesson",
          "title": "Three flagship projects, two minutes each",
          "minutes": 6,
          "body": [
            {
              "p": "Your portfolio's job is to get you an interview. The people looking at it are busy: a recruiter who is not an engineer, and a hiring manager who has dozens of candidates. Most will spend a couple of minutes. Design for that."
            },
            {
              "h": "Why three, and which three"
            },
            {
              "p": "Three strong projects beat twelve weak ones. A long list of tutorial clones looks like coursework; three projects with your own decisions and numbers look like engineering. Pick projects that show different skills. For this track, a good set is a RAG system, an agent or MCP server, and either the extraction pipeline, the eval harness, or the fine-tuned small model. If one of them has real users, even a handful, lead with it."
            },
            {
              "h": "The top of each README"
            },
            {
              "p": "The first screen of the README does most of the work. In order:"
            },
            {
              "ol": [
                "**One sentence**: what it does and for whom.",
                "**A demo**: a two-minute video link or a short animated screen capture.",
                "**Results**: a small eval table with quality, latency and cost.",
                "**An architecture diagram**: boxes and arrows, readable at a glance.",
                "**Quick start**: how to run it in one or two commands."
              ]
            },
            {
              "p": "Everything else, such as detailed design notes, ablations and setup for development, goes further down. A hiring manager who is interested will scroll."
            },
            {
              "h": "A worked example"
            },
            {
              "p": "Compare two openings. The first: “A RAG app built with Python, LangChain and a vector database.” That describes tools, not value. The second: “Answers questions about a library's docs with cited sources. On 60 real developer questions, hybrid search plus reranking raised recall at five over embeddings alone, at a cost of under a cent per question.” Then a video, a table with the numbers, and a diagram. The second tells the reader in ten seconds that you build, measure and think about cost."
            },
            {
              "h": "Where the projects live"
            },
            {
              "p": "Pin the three repositories on your GitHub profile and write a short profile README that links them. Add a simple personal site or portfolio page if you can, with the same three projects, your write-ups and a way to contact you. If you host a live demo, protect it with a spending cap and rate limits; a demo that is down or has drained your budget hurts more than no demo."
            },
            {
              "tip": "Check every repository for secrets before making it public. API keys committed by accident, even in old commits, are found and abused quickly. Rotate any key that was ever committed."
            },
            {
              "key": "Three distinct projects, each with one sentence, a demo, an eval table and a diagram on the first screen, beat a long list of tutorials."
            }
          ]
        },
        {
          "kind": "lesson",
          "title": "Two-minute demo videos",
          "minutes": 5,
          "body": [
            {
              "p": "A short demo video is the fastest way to show that a project works. Many reviewers will never clone your repository, but they will press play. Two minutes is the target: long enough to show something real, short enough that people finish it."
            },
            {
              "h": "A script that works"
            },
            {
              "ul": [
                "**0 to 15 seconds: the problem.** Who has it and why it matters. Not your name, not the tech stack.",
                "**15 to 75 seconds: the demo.** The main happy path, then one hard case that shows the system handling something tricky, such as a question with no answer in the docs.",
                "**75 to 105 seconds: how it works.** The architecture diagram, with one sentence per box.",
                "**105 to 120 seconds: the numbers and what is next.** Your eval results, cost and latency, and one thing you would improve."
              ]
            },
            {
              "h": "Recording tips"
            },
            {
              "p": "Write the script and rehearse it twice before recording. Prepare the inputs in advance so you are not typing slowly on camera. Make the font large and close unrelated windows and notifications. Cut dead time, such as waiting for a slow response, or say what is happening while it loads. Add captions if your tool supports them; many people watch without sound. Tools such as Loom, OBS or your operating system's built-in screen recorder are all fine. The content matters far more than the editing."
            },
            {
              "h": "Worked example"
            },
            {
              "p": "For an ops agent with its own MCP server, a strong demo opens with: on-call engineers waste time pulling logs from three systems. It then shows the agent answering an incident question, and shows it asking for human approval before a write action such as restarting a service. It then shows the diagram and finishes with the task-success rate on the agent eval set and the average cost per task. The approval step is the hard case, and it shows judgment as well as function."
            },
            {
              "h": "Common mistakes"
            },
            {
              "ul": [
                "Spending the first thirty seconds on an introduction or a title card. Viewers leave before the demo starts.",
                "Showing only the happy path. One hard case, handled well, is far more convincing.",
                "Reading the code line by line. Show the diagram instead and keep the code in the repository.",
                "Leaving out the numbers. A demo shows that it works once; the eval table shows how well it works in general."
              ]
            },
            {
              "tip": "Never show a real API key, a customer's data or a private dashboard on screen. Use test data and blur anything sensitive before you publish."
            },
            {
              "key": "Problem, demo with one hard case, architecture, numbers: in two minutes, with no dead air."
            }
          ]
        },
        {
          "kind": "lesson",
          "title": "Writing in public and your first open-source contribution",
          "minutes": 6,
          "body": [
            {
              "p": "Writing about your work does three things at once. It proves you can communicate, which every engineering job needs. It makes you findable when someone searches for a problem you solved. And it forces you to understand your project well enough to explain it, which is excellent interview preparation."
            },
            {
              "h": "What to write"
            },
            {
              "p": "The best posts come straight from your projects. A project write-up: problem, design, eval numbers, cost and latency, what you would change. A lesson post: what happened when you compared two chunking strategies on your own data. A failure post: the bug that took two days and what it taught you. Specific beats general. There are thousands of posts explaining what RAG is; there are very few showing what happened when one person measured it carefully on real data."
            },
            {
              "h": "A structure for an 800-word project write-up"
            },
            {
              "ol": [
                "**The problem** and who has it, in one paragraph.",
                "**The design**, with the diagram and the two or three key decisions.",
                "**The evaluation**: how you built the eval set and what the numbers were.",
                "**Cost and latency**, measured.",
                "**What went wrong** and what you would change.",
                "**A link** to the repository and demo."
              ]
            },
            {
              "p": "Publish on your own site if you have one, and share it where your target readers already are, such as LinkedIn or a relevant community forum. Consistency matters more than reach: three solid posts are a real asset in an interview, even if few people read them at first."
            },
            {
              "h": "Your first open-source contribution"
            },
            {
              "p": "One merged pull request shows you can work in someone else's codebase, follow their conventions and take review feedback. The easiest way in is a library you already used in your projects. Did you hit a confusing error message, a missing example in the docs, or a small bug? That is your contribution."
            },
            {
              "ol": [
                "Read the project's contributing guide and recent merged pull requests to see what maintainers expect.",
                "For anything beyond a typo, open an issue first and ask whether a fix would be welcome.",
                "Keep the pull request small and focused, with tests if the project uses them.",
                "Respond to review comments politely and promptly. Maintainers are often volunteers."
              ]
            },
            {
              "tip": "Do not open low-effort pull requests generated by an AI tool that you have not understood and tested. Maintainers increasingly reject them, and a rejected spam pull request is a negative signal, not a positive one."
            },
            {
              "key": "Write specific posts from your own projects with real numbers, and make one small, careful contribution to a library you actually use."
            }
          ]
        },
        {
          "kind": "read",
          "title": "Learn in Public",
          "url": "https://swyx.io/learn-in-public",
          "source": "swyx (Shawn Wang)",
          "minutes": 10,
          "why": "A short, widely shared essay on building a public record of what you learn: write what you wish you had found, and treat mistakes made in public as fast feedback. Read it for the mindset; you do not need to follow every tactic."
        },
        {
          "kind": "practice",
          "ex": 6,
          "title": "Publish an 800-word write-up of your flagship project",
          "brief": "Write and publish an 800-word post about your flagship project covering the problem, design, eval numbers, cost and latency, and what you would change.",
          "steps": [
            "Pick your strongest project and collect its numbers: eval results, cost per request, latency, and any usage.",
            "Draft using the six-part structure from the lesson. Include the architecture diagram and the results table.",
            "Cut to about 800 words. Remove tool lists that do not explain a decision.",
            "Check for secrets, private data and claims you cannot back with a number or a link.",
            "Publish it, link it from the project README and your portfolio page, and share it in one place your target readers visit."
          ],
          "check": [
            {
              "q": "Your draft is 1,600 words, and half of it lists the libraries you installed. What do you cut first?",
              "options": [
                "The evaluation section with its results table",
                "The section on what you would change next time",
                "The tool lists that do not explain a decision",
                "The problem statement and who the users are"
              ],
              "answer": 2,
              "explain": "Readers care about decisions and results. Tool lists without reasons add length but not insight, while the eval and reflection sections are what make the post worth reading."
            },
            {
              "q": "Which numbers should the write-up report?",
              "options": [
                "GitHub stars, forks and the number of visitors",
                "Quality, cost and latency, and how you measured",
                "Lines of code, commits and the hours you spent",
                "The model's parameter count and context length"
              ],
              "answer": 1,
              "explain": "Quality, cost and latency are the numbers that show engineering judgment, and saying how you measured makes them credible. Stars, code size and model specifications say little about the system."
            }
          ]
        }
      ],
      "quiz": [
        {
          "q": "A recruiter will spend about two minutes on your GitHub. What should the first screen of each flagship README show?",
          "options": [
            "A full list of the dependencies and the versions you tested with",
            "What it does in a sentence, a demo, an eval table and a diagram",
            "The story of how you got into programming and why you built it",
            "Step-by-step setup instructions for a local development environment"
          ],
          "answer": 1,
          "explain": "The first screen has to communicate value fast: what, proof it works, how well, and how it is built. Dependencies, setup and personal background belong further down."
        },
        {
          "q": "You have seven projects: four tutorial follow-alongs and three you designed with your own evals. Which do you feature?",
          "options": [
            "All seven, because volume shows that you practise consistently",
            "The four tutorials, because they use the most popular tools",
            "The three you designed, because they show your decisions and evals",
            "The newest one, because it shows your current level most clearly"
          ],
          "answer": 2,
          "explain": "Projects with your own decisions and numbers show engineering; tutorial clones look like coursework. Three distinct strong projects beat a long, mixed list, and a single project hides your range."
        },
        {
          "q": "What should the first 15 seconds of a two-minute demo video cover?",
          "options": [
            "The problem and who has it",
            "Your name and background",
            "The full technology stack",
            "How long it took to build"
          ],
          "answer": 0,
          "explain": "Viewers decide quickly whether to keep watching. The problem makes them care; your background and stack can come later or not at all."
        },
        {
          "q": "You want to host a live demo that calls a paid model API. What is the most important precaution?",
          "options": [
            "Put the API key in the frontend code so that the demo responds faster",
            "Remove the usage limits so that reviewers do not run into an error",
            "Host it on your own laptop so that you can watch the traffic to it",
            "Keep the key on a server, and add a spending cap and rate limits"
          ],
          "answer": 3,
          "explain": "A public endpoint without limits can drain your budget, and a key in frontend code is visible to anyone. Hosting on a laptop makes the demo unreliable and does not cap spending. Server-side keys with caps keep the demo safe and available."
        },
        {
          "q": "Which first open-source contribution is most likely to be merged and to impress?",
          "options": [
            "A large refactor that makes a popular library's core module cleaner",
            "Many AI-generated pull requests across several unrelated repositories",
            "A small, tested fix for a problem you hit while using a library",
            "A pull request that updates the project's code style to a newer standard"
          ],
          "answer": 2,
          "explain": "Small, focused fixes grounded in real use are welcome and show you can work in someone else's codebase, especially if you follow its contributing guide. Large unrequested refactors, style changes and low-effort AI pull requests are usually rejected."
        },
        {
          "q": "Which blog post idea is likely to be most valuable to readers and to hiring managers?",
          "options": [
            "“What is RAG?”: a clear introduction for complete beginners",
            "“The ten best AI tools this month”, with a short review of each",
            "“Attention Is All You Need”, summarised in plain language",
            "“Two chunking strategies compared on my own data”, with numbers"
          ],
          "answer": 3,
          "explain": "Specific, measured experience is rare and shows how you work. General introductions, tool lists and paper summaries already exist in large numbers and show little about you."
        }
      ]
    },
    {
      "id": "c6",
      "title": "Mock interviews, the job search and negotiation",
      "summary": "Practise every round under real conditions, target the right companies through referrals, run your search as a pipeline, and negotiate the offer.",
      "topics": [
        6,
        7
      ],
      "outcomes": [
        "Choose target companies across AI-native startups, product companies, consultancies and forward-deployed roles",
        "Get referrals and run your search as a tracked pipeline with five or more companies moving",
        "Run mock interviews that produce specific fixes, and negotiate an offer calmly"
      ],
      "steps": [
        {
          "kind": "lesson",
          "title": "Where applied AI engineers get hired",
          "minutes": 6,
          "body": [
            {
              "p": "“AI engineer” covers very different jobs at very different companies. Knowing the types helps you aim your applications, tailor your portfolio and predict the interview loop."
            },
            {
              "h": "Four kinds of employer"
            },
            {
              "ul": [
                "**AI-native startups.** The product is built on models. You ship end to end, fast, across the stack. Interviews lean on take-homes, live builds and deep dives. Compensation often includes a large share of equity, which is uncertain. Good fit if you like speed and breadth.",
                "**Product companies adding AI.** An established product, such as a SaaS tool, a bank or a retailer, adding AI features. Expect a classic software loop with an LLM round added. Strong software engineering fundamentals matter here. Usually more stable pay and more structure.",
                "**Consultancies and agencies.** You build AI solutions for many clients. Variety is high and the work rewards clear communication and fast scoping. Interviews may include case-style questions about a client problem.",
                "**Forward-deployed roles.** Engineers who work directly with customers to make an AI product succeed in their environment. AI companies and some larger software firms hire for this. Interviews often include a customer role-play and a live build. Good fit if you enjoy people as much as code."
              ]
            },
            {
              "p": "There are also research engineer roles at AI labs, which usually need deeper ML and performance skills than this track covers, and ML engineer roles that centre on training models. Read the role descriptions on the Track page if you are unsure which you are targeting."
            },
            {
              "h": "Reading job posts"
            },
            {
              "p": "Job titles are inconsistent; the description is what counts. Look for words such as evals, RAG, agents, LLM APIs, prompt engineering and production. Look for what they ship: a customer-facing assistant, internal tools, a document pipeline. Then match one of your flagship projects to it, and mention it in your application."
            },
            {
              "h": "A worked example of focus"
            },
            {
              "p": "Say you are a career changer from finance with three projects: a document extraction pipeline, a RAG system and an eval harness. Your best targets are product companies in finance adding AI, and consultancies with finance clients, because your domain knowledge is a real advantage there. You might still apply to a few AI-native startups, but you would lead with the extraction project and your knowledge of financial documents."
            },
            {
              "tip": "Do not apply everywhere with the same CV. Pick two segments where your background and projects fit best, and tailor the top of your CV and your first message for each."
            },
            {
              "key": "Pick the employer types where your projects and background fit, and match a flagship project to each role you apply for."
            }
          ]
        },
        {
          "kind": "lesson",
          "title": "Referrals, outreach and running a pipeline",
          "minutes": 6,
          "body": [
            {
              "p": "Cold applications through a careers page are the weakest channel. Many companies receive far more applications than they can read carefully, and referred candidates are often screened first. Your time is better spent getting introduced than sending a hundred identical applications."
            },
            {
              "h": "Getting referrals"
            },
            {
              "p": "Start with people you already know: former colleagues, classmates, people from courses and communities. Then widen to second-degree connections and to people whose work you know, such as the author of a blog post or conference talk you learned from. Meetups, open-source projects and AI engineering communities are good places to meet engineers at companies you want to join."
            },
            {
              "p": "When you reach out, keep it short and specific. Say who you are in one line, what you built that is relevant to their team, and what you are asking for. For example: you are an engineer who built an eval harness for an LLM extraction pipeline, you saw their team is hiring for an applied AI role, and you would value fifteen minutes to learn about the team, or a referral if they think you fit. Link the project. Make it easy to say yes, and accept no gracefully."
            },
            {
              "code": "Hi Sam, I'm an applied AI engineer. I watched your talk on evaluating support agents.\nI built something close: an agent eval harness with a task-success suite (repo + 2-min demo: <link>).\nI'm applying for the Applied AI Engineer role on your team. Would you be open to a\n15-minute chat, or to referring me if you think I'd fit? Thanks either way.",
              "lang": "text"
            },
            {
              "h": "Run it like a pipeline"
            },
            {
              "p": "Track every company in a simple spreadsheet: company, role, contact, channel, stage, next action, date. Review it weekly. The goal for this course is applications or referrals moving at five or more companies at once. Moving means something is happening, such as a scheduled screen or a referral submitted, not just a sent application."
            },
            {
              "ul": [
                "Set weekly targets for actions you control: new conversations started, referrals asked for, applications sent.",
                "Follow up once, politely, after about a week of silence.",
                "Try to run processes in parallel so offers arrive close together. That gives you choices and negotiating leverage.",
                "After each rejection, write down what you can learn, and move on quickly."
              ]
            },
            {
              "h": "Your CV"
            },
            {
              "p": "Keep it to one page if you can. Put a projects section near the top if your past jobs are not in AI, with one line per project that includes a number: what it does and how well. Use the same words as the job description where they truly apply."
            },
            {
              "tip": "A job search is a numbers game with a lot of noise. A rejection usually reflects many factors you cannot see. Judge yourself on the actions you took each week, not on any single response."
            },
            {
              "key": "Spend your time on referrals and targeted outreach, track every company, and keep five or more processes moving at once."
            }
          ]
        },
        {
          "kind": "read",
          "title": "AI Engineer conference talks",
          "url": "https://www.youtube.com/@aiDotEngineer",
          "source": "AI Engineer on YouTube",
          "minutes": 120,
          "res": 4,
          "why": "Search the channel for talks by engineers at the companies you are applying to. Watch two or three: note the problems they describe and the tools they use, and mention a specific point in your interviews or outreach message. Skip talks that are mostly product announcements."
        },
        {
          "kind": "video",
          "title": "Hiring & Building an AI Engineering Team",
          "youtubeId": "IxXMKT2FDRk",
          "channel": "AI Engineer",
          "minutes": 29,
          "why": "Bryan Bischof's AI Engineer World's Fair talk on hiring AI engineers, from the hiring manager's side. Listen for the skills and habits he looks for and compare them with what your portfolio shows."
        },
        {
          "kind": "lesson",
          "title": "Mock interviews that change your score",
          "minutes": 5,
          "body": [
            {
              "p": "Reading about interviews does not make you good at them. Doing them does. A mock interview is a practice round under real conditions: a time limit, a stranger or a role-playing interviewer, talking out loud, and feedback at the end."
            },
            {
              "h": "Who to practise with"
            },
            {
              "ul": [
                "**A peer** who is also job hunting. Trade sessions: you interview them, they interview you. Being the interviewer teaches you what a good answer sounds like.",
                "**An AI interviewer.** Prompt a capable model to play a specific round, give it a rubric, ask it to stay in role, ask follow-ups and only give feedback at the end. Useful for volume, especially behavioral and concept rounds, but it tends to be too generous, so ask it to be strict and name specific weaknesses.",
                "**Experienced engineers**, through paid services or your network. Most valuable close to real interviews."
              ]
            },
            {
              "h": "Make every mock produce fixes"
            },
            {
              "p": "After each mock, write down three specific fixes. Not “be better at system design”, but “state the numbers before drawing anything”, “test empty input before saying I'm done”, “cut the context in my conflict story to two sentences”. Bring those three fixes into the next mock of the same type and check whether they held."
            },
            {
              "h": "Cover every round, then repeat the weak ones"
            },
            {
              "p": "The exit criterion for this course is passing two mock interviews of each type. Start with one of each, coding, LLM practical, AI system design and behavioral, to find your weakest round. Then repeat that round until you pass it twice. Record sessions when you can; watching yourself is uncomfortable and very effective."
            },
            {
              "h": "What a pass looks like"
            },
            {
              "p": "Decide before each mock what counts as a pass, so you judge yourself against the round's goals rather than your mood. A sensible bar for each type:"
            },
            {
              "ul": [
                "**Coding**: a correct solution to one medium problem in about 30 minutes, with complexity stated and tests run, and no long silences.",
                "**LLM practical**: a working feature, a small eval with a score, and a clear account of what still fails, inside the time limit.",
                "**AI system design**: requirements and numbers first, a simple end-to-end design, then evaluation, failure modes and cost, all covered before time runs out.",
                "**Behavioral**: stories of two to three minutes with your actions at the centre, a measured result, and calm answers to follow-ups."
              ]
            },
            {
              "tip": "Do not only practise the rounds you enjoy. Most candidates repeat their strongest round because it feels good. Your offer depends on your weakest round."
            },
            {
              "key": "Practise under real conditions, write three specific fixes after every mock, and repeat your weakest round until you pass it twice."
            }
          ]
        },
        {
          "kind": "practice",
          "ex": 4,
          "title": "Four mock interviews, one of each type",
          "brief": "Do four mock interviews with a peer or an AI interviewer: coding, LLM practical, AI system design and behavioral. Write down three fixes after each.",
          "steps": [
            "Coding: one medium problem in 30 minutes, talking aloud the whole time, with tests at the end.",
            "LLM practical: build a small extraction or RAG feature with a 10-case eval in 60 to 90 minutes.",
            "AI system design: 45 minutes on a prompt from the System design page, starting with requirements and numbers.",
            "Behavioral: 30 minutes using your story bank, with an interviewer who asks follow-ups.",
            "After each mock, write three specific fixes and a pass or not-yet verdict against the round's goals. Schedule a repeat of the weakest round."
          ],
          "check": [
            {
              "q": "In the LLM practical mock, how many eval cases does the exercise ask you to build?",
              "options": [
                "None",
                "Ten",
                "One hundred",
                "Three"
              ],
              "answer": 1,
              "explain": "The brief asks for a 10-case eval in 60 to 90 minutes. Ten cases are enough to show failures and a before-and-after score inside the time limit."
            },
            {
              "q": "Which of these is a useful “fix” to write down after a system design mock?",
              "options": [
                "“Be more structured and confident in system design interviews.”",
                "“Read more about AI system design before the next session.”",
                "“Ask for volume, latency target and budget before drawing.”",
                "“Use more diagrams, and make the answers easier to follow.”"
              ],
              "answer": 2,
              "explain": "A fix must be specific enough to check in the next mock. Vague intentions cannot be tested and rarely change behaviour."
            },
            {
              "q": "Your AI interviewer gave every answer high marks. What is the best adjustment?",
              "options": [
                "Tell it to be strict and name three specific weaknesses per session",
                "Take the high marks as a sign that you are ready for real interviews",
                "Switch your practice to the round where your marks are the highest",
                "Ask it for the model answers first, so you know what it looks for"
              ],
              "answer": 0,
              "explain": "AI interviewers tend to be generous by default. A strict rubric and a demand for specific weaknesses make the feedback useful; generous marks prove little, and seeing answers first removes the practice."
            }
          ]
        },
        {
          "kind": "practice",
          "ex": 1,
          "title": "Six mock interviews",
          "brief": "Do six mock interviews: two coding, two system design, one LLM concepts and one behavioral. If you did the four-mock exercise, add the rounds needed to reach these counts.",
          "steps": [
            "Schedule all six over two to three weeks, with at least one person-led session if you can find a peer or mentor.",
            "Coding: two sessions of one or two problems each, timed, talking aloud.",
            "System design: two 45-minute sessions on different prompts from the System design page.",
            "LLM concepts: 30 to 45 minutes of questions from the question bank asked in random order, with follow-ups.",
            "Behavioral: 30 to 45 minutes with follow-ups. After every session, write three fixes and check the previous session's fixes."
          ],
          "check": [
            {
              "q": "Your two system design mocks both ran out of time before you discussed evaluation. What is the most useful change for the next one?",
              "options": [
                "Skip the clarifying questions, and go straight to the architecture",
                "Draw more detailed diagrams, so there is less to explain out loud",
                "Spend less time on numbers and more on naming each component",
                "Limit the opening to ten minutes and reserve time for the eval plan"
              ],
              "answer": 3,
              "explain": "Evaluation and failure modes are what make it AI system design, so they need protected time. Skipping requirements usually costs more time later, and more diagram or component detail makes the problem worse."
            },
            {
              "q": "Which round mix does this exercise ask for?",
              "options": [
                "Three coding, one LLM concepts, two take-home reviews",
                "Two coding, two system design, one concepts, one behavioral",
                "One coding, three behavioral, two system design mocks",
                "One of each round type, plus two take-home projects"
              ],
              "answer": 1,
              "explain": "The exercise asks for two coding, two system design, one LLM concepts and one behavioral, which covers every round of a typical loop with extra practice on the two hardest to improve quickly."
            }
          ]
        },
        {
          "kind": "read",
          "title": "interviewing.io",
          "url": "https://interviewing.io/",
          "source": "interviewing.io",
          "minutes": 60,
          "res": 5,
          "why": "Optional, and paid. Anonymous mock interviews with senior engineers who interview for large tech companies. Worth it for one or two sessions close to your real loops, once free peer and AI mocks have fixed the obvious problems."
        },
        {
          "kind": "lesson",
          "title": "Negotiation basics",
          "minutes": 6,
          "body": [
            {
              "p": "Many engineers accept the first offer because negotiating feels awkward. Companies usually expect some negotiation and often leave room for it. A polite, well-prepared request rarely loses an offer, and the difference compounds over years, because future raises build on your starting pay."
            },
            {
              "h": "Know what is in an offer"
            },
            {
              "ul": [
                "**Base salary**: the fixed pay.",
                "**Equity**: stock units at public companies; at startups, usually stock options with a strike price and a vesting schedule, often four years with a one-year cliff.",
                "**Bonus and sign-on bonus**: sign-on is often the easiest part to increase.",
                "**Level or title**: it sets your pay band and future growth.",
                "**Everything else**: start date, remote work, learning budget, equipment."
              ]
            },
            {
              "h": "Before the offer"
            },
            {
              "p": "Research market pay for the role, level and location using salary data sites such as Levels.fyi and conversations with people in similar roles. When a recruiter asks for your expectations early, you can say you want to learn more about the role first and are confident you can agree on a fair number. If pushed, give a researched range whose bottom is a number you would be happy with. You do not need to share your current salary."
            },
            {
              "h": "When the offer arrives"
            },
            {
              "ol": [
                "**Thank them and show enthusiasm.** You want them to feel you want to join.",
                "**Get it in writing**, with every component, before deciding anything.",
                "**Ask for time.** A few days is a normal request.",
                "**Make one clear request**, with a reason: market data, a competing offer, or the scope of the role. Ask for a specific number.",
                "**Negotiate the package together.** Ask for everything you want in one conversation rather than one item at a time."
              ]
            },
            {
              "h": "Worked example: startup equity"
            },
            {
              "p": "A startup offers options on 0.1 percent of the company. That number alone tells you little. Ask for the number of options, the total fully diluted shares, the strike price, the price per share in the latest funding round, the vesting schedule, and how long you have to exercise options if you leave. Treat startup equity as a possible upside, not a guaranteed part of your pay, and make sure the base salary works for you on its own."
            },
            {
              "tip": "Never invent a competing offer. Recruiters talk, and some ask for proof. If you have no competing offer, negotiate with market data and your enthusiasm for the role instead."
            },
            {
              "p": "This is general career guidance, not financial or legal advice. For a complex equity package, it can be worth asking an adviser."
            },
            {
              "key": "Research the market, get the offer in writing, ask once for a specific package with a reason, and never bluff."
            }
          ]
        },
        {
          "kind": "read",
          "title": "Tech Interview Handbook",
          "url": "https://www.techinterviewhandbook.org/",
          "source": "Yangshun Tay",
          "minutes": 90,
          "res": 1,
          "why": "Read the resume section before you send applications and the negotiation section before your first offer call. The behavioral pages are already covered in chapter 4, and the algorithm pages overlap with Grind 75, so skip those."
        },
        {
          "kind": "video",
          "title": "How to Negotiate a Big Tech Offer as a Software Engineer",
          "youtubeId": "cbngWLr7BC4",
          "channel": "The Pragmatic Engineer",
          "minutes": 17,
          "why": "A conversation with Rahul Pandey on negotiating software engineering offers. Watch for which parts of an offer can move and how to ask without souring the relationship. The examples are from big tech, but the principles apply to startups too."
        },
        {
          "kind": "read",
          "title": "Ten Rules for Negotiating a Job Offer",
          "url": "https://haseebq.com/my-ten-rules-for-negotiating-a-job-offer/",
          "source": "Haseeb Qureshi",
          "minutes": 25,
          "why": "Optional, for depth. A widely cited engineer's guide to negotiating, written from his own job search. Read the rules on getting everything in writing, keeping your options open and staying positive. The numbers in it are dated; the principles are not."
        }
      ],
      "quiz": [
        {
          "q": "You have ten hours for job hunting this week. Which plan is most likely to produce interviews?",
          "options": [
            "Send 100 applications through careers pages with the same CV",
            "Contact people at ten target companies and ask for referrals",
            "Rewrite your CV from scratch until it reads perfectly",
            "Finish your portfolio before you contact any companies"
          ],
          "answer": 1,
          "explain": "Referrals and targeted outreach, with a specific message and a project link, convert far better than cold applications. Endless CV rewrites and waiting for perfection produce no conversations."
        },
        {
          "q": "You are interviewing for a forward-deployed engineer role. Which round should you prepare most specifically for?",
          "options": [
            "A role-play where you scope a problem with a customer",
            "A coding round built around hard dynamic programming",
            "A whiteboard derivation of the attention equations",
            "A live exercise training a model on a GPU cluster"
          ],
          "answer": 0,
          "explain": "Forward-deployed engineers work directly with customers, often non-technical ones, so loops often include customer role-play and a live build. Hard puzzles and deep training theory are rarely the focus."
        },
        {
          "q": "On the first recruiter call you are asked for your salary expectations. What is a good response?",
          "options": [
            "Give the lowest number you would accept, so that you seem flexible",
            "Refuse to discuss pay until the company has made a written offer",
            "Ask about the role first; if pressed, give a range you researched",
            "Tell them your current salary and ask for five percent on top"
          ],
          "answer": 2,
          "explain": "Deferring, then giving a researched range whose bottom you would be happy with, keeps your options open without being difficult. Your lowest acceptable number becomes the ceiling, a flat refusal creates friction, and anchoring to current pay ignores the market for the new role."
        },
        {
          "q": "A recruiter calls with a verbal offer. What do you do?",
          "options": [
            "Accept on the call, so that they do not change their mind",
            "Counter with a higher number while they are still on the call",
            "Say you need to think, and end the call without further comment",
            "Thank them, and ask for it in writing and for a few days"
          ],
          "answer": 3,
          "explain": "Enthusiasm plus a written offer and a little time to review it is the standard, safe path. Accepting on the spot gives up leverage, countering before you have the details means negotiating blind, and a cold exit signals low interest."
        },
        {
          "q": "A startup offers “0.1% equity.” Which question matters most to understand its value?",
          "options": [
            "The amount the company raised and the names of its investors",
            "The share count, strike price and latest preferred share price",
            "The number of employees and how many also received equity",
            "The founders' track record and their plans for going public"
          ],
          "answer": 1,
          "explain": "The number of options, the fully diluted share count and those prices let you work out what the options might be worth and what exercising them would cost. A percentage alone hides the strike price and dilution, and funding, headcount or founder history do not fill that gap."
        },
        {
          "q": "Company A has made you an offer that expires in a week. Company B, which you prefer, has just scheduled your final round. What do you do?",
          "options": [
            "Tell B about the deadline, and ask A for a short extension",
            "Accept A now and cancel the final round with Company B",
            "Tell both of them that you have a second competing offer",
            "Say nothing to either one and see if the timing works out"
          ],
          "answer": 0,
          "explain": "Companies often speed up for candidates with offers, and modest extensions are commonly granted. Accepting now gives up the company you prefer, inventing offers is dishonest and risky, and silence leaves the outcome to chance."
        },
        {
          "q": "Your mock interview record shows you passed two coding mocks and failed two system design mocks. What next?",
          "options": [
            "Do more coding mocks, to keep your strongest round sharp",
            "Stop the mocks and learn from real interviews instead",
            "Focus on system design, using the fixes from the failed mocks",
            "Switch to behavioral mocks, since you have not done any yet"
          ],
          "answer": 2,
          "explain": "Offers depend on your weakest round. Repeating system design with specific fixes until you pass twice is how the exit criterion is met. Other rounds still need their turn, but the known failure comes first."
        }
      ]
    }
  ],
  "exam": [
    {
      "q": "A hiring manager says: “Your CV lists six AI projects but I can't tell what any of them do.” What is the most effective fix?",
      "options": [
        "Add more projects, so that the CV shows a wider range of skills",
        "Feature three, each opening with a summary, demo and eval table",
        "Add a longer skills section that lists the libraries you used",
        "Remove the projects and give more space to your work history"
      ],
      "answer": 1,
      "explain": "Three strong, distinct projects that are clear in two minutes are what the portfolio is for; a diagram at the top of each README helps too. More projects or longer skill lists add noise, not evidence."
    },
    {
      "q": "In a live build, which result would most impress an applied AI interviewer?",
      "options": [
        "A polished interface that works well on the one example you show",
        "A complex multi-agent design that is close to being finished",
        "A clear explanation of the techniques you would try with more time",
        "A simple pipeline with a small eval and one measured improvement"
      ],
      "answer": 3,
      "explain": "Measured, simple, working beats impressive but unproven. The eval, the before-and-after score and a list of remaining failures show the habits the role needs."
    },
    {
      "q": "Your take-home README has a working system but no numbers. What is the single most valuable addition?",
      "options": [
        "A small eval with three analysed failures",
        "A detailed history of the project's versions",
        "A Docker configuration for production use",
        "Links to the documentation of each framework"
      ],
      "answer": 0,
      "explain": "An eval with numbers and error analysis is the biggest differentiator in AI take-homes. The others are nice to have but prove nothing about quality."
    },
    {
      "q": "In a project deep dive you are asked why you added a reranker. Which answer is strongest?",
      "options": [
        "“Rerankers are a best practice for RAG, and most production systems I've read about use one.”",
        "“It made the pipeline more sophisticated, and the answers looked better when I tried a few.”",
        "“The right chunk was retrieved but ranked low. Reranking raised recall at five, for some latency.”",
        "“A blog post measured a large improvement from it, so I expected the same gain on our data.”"
      ],
      "answer": 2,
      "explain": "The strong answer traces the decision from error analysis to a measured result and names the cost. The others rely on popularity, impressions or someone else's data, and give no evidence specific to this system."
    },
    {
      "q": "Which behavioral answer structure gives the interviewer the most to score?",
      "options": [
        "Brief context, your own actions in detail, a result and a reflection",
        "A full description of the company context, then a short outcome summary",
        "A list of your main strengths, with a one-line example of each",
        "A story told as “we” from start to end, so that credit is shared"
      ],
      "answer": 0,
      "explain": "STAR(R) with actions at the centre gives clear evidence for each signal. Long context, strength lists and all-“we” stories hide what you personally did."
    },
    {
      "q": "In a coding round you need the shortest route between two stations on a map where every connection takes the same time. What do you use?",
      "options": [
        "A heap of stations ordered by their names",
        "Breadth-first search from the start station",
        "Depth-first search, stopping at the first path",
        "Sorting the stations, then using two pointers"
      ],
      "answer": 1,
      "explain": "With equal edge costs, BFS reaches the goal first along a shortest path. DFS finds some path, not necessarily the shortest; the other options do not fit the problem."
    },
    {
      "q": "You have done one mock of each type and failed AI system design. What gets you closest to the exit criterion of passing two mocks of each type?",
      "options": [
        "Repeat coding mocks until they feel effortless, then return to design",
        "Read three more system design articles before you book another mock",
        "Schedule real interviews and treat the first few of them as practice",
        "Write three fixes, then repeat system design mocks until you pass two"
      ],
      "answer": 3,
      "explain": "Targeted repetition with specific fixes is how a weak round improves, while one of each other type keeps going alongside. Practising strong rounds feels good but does not move the weakest score, and reading alone is not practice under real conditions."
    },
    {
      "q": "You have sent 40 cold applications and have no responses after three weeks. What change is most likely to get processes moving at five or more companies?",
      "options": [
        "Send 40 more applications, with a CV that lists more keywords",
        "Pause the applications until you have finished a fourth project",
        "Switch to referrals and targeted outreach with a project link",
        "Apply to the largest companies, because they have more openings"
      ],
      "answer": 2,
      "explain": "Referred and targeted candidates are usually seen first, and tracking every contact in a pipeline shows what is moving. Repeating a channel that is not working, or waiting, does not change the outcome."
    },
    {
      "q": "An interviewer asks how you would cut your RAG system's costs, and you have not measured cost per feature. What do you say first?",
      "options": [
        "“I'd measure cost per request and per feature, then test changes against evals.”",
        "“I'd switch to the cheapest model available, then see if any users complain.”",
        "“I'd fine-tune a smaller model, since that reliably brings the cost down.”",
        "“I'd leave cost alone until we scale, because quality matters more right now.”"
      ],
      "answer": 0,
      "explain": "Measure first, then apply levers such as prompt caching, shorter context or routing easy queries to a smaller model, one at a time, while guarding quality with evals. Blind model swaps risk quality, fine-tuning is not always cheaper, and ignoring cost is a red flag."
    },
    {
      "q": "You receive an offer you are excited about, and you have no competing offers. How do you negotiate?",
      "options": [
        "Mention a competing offer, without details, to create some urgency",
        "Accept quickly, because negotiating without leverage rarely works",
        "Get it in writing, then make one request based on market data",
        "Ask for small increases to one component at a time over several calls"
      ],
      "answer": 2,
      "explain": "Market data and enthusiasm are real leverage, and one clear request covering the whole package is easy for a recruiter to take forward. Inventing offers is dishonest, accepting at once leaves money unasked for, and piecemeal requests frustrate everyone."
    }
  ]
};
