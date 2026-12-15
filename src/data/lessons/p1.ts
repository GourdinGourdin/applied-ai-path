import type { LessonCourse } from "./types";

export const lessons: LessonCourse = {
  "courseId": "p1",
  "chapters": [
    {
      "id": "c1",
      "title": "Python you will actually use",
      "summary": "The core Python an AI engineer writes every day: typed functions, dataclasses, comprehensions, generators, exceptions and context managers.",
      "topics": [
        0
      ],
      "outcomes": [
        "Write small typed functions and dataclasses that a reviewer can read at a glance",
        "Choose between a list comprehension, a loop and a generator for a given job",
        "Handle errors with specific exceptions and clean up resources with context managers"
      ],
      "steps": [
        {
          "kind": "lesson",
          "title": "Typed functions, classes and dataclasses",
          "minutes": 8,
          "body": [
            {
              "p": "Almost every piece of an AI system is ordinary Python. You load data, call an API, parse a reply and save a result. This lesson covers the building blocks you will use in all of it: functions, type hints, classes and dataclasses."
            },
            {
              "h": "Functions with type hints"
            },
            {
              "p": "A type hint says what a function expects and what it returns. Python does **not** enforce hints when the code runs. They are documentation that tools can check. Your editor uses them for autocomplete, and a type checker such as mypy or Pyright reads them and flags mistakes before you run anything. Libraries like Pydantic and FastAPI go further and use hints at runtime to validate data."
            },
            {
              "code": "def truncate(text: str, max_chars: int = 200) -> str:\n    \"\"\"Cut text to max_chars, adding an ellipsis if it was cut.\"\"\"\n    if max_chars < 1:\n        raise ValueError(\"max_chars must be at least 1\")\n    if len(text) <= max_chars:\n        return text\n    return text[: max_chars - 1] + \"…\"\n\ndef first_match(items: list[str], prefix: str) -> str | None:\n    for item in items:\n        if item.startswith(prefix):\n            return item\n    return None",
              "lang": "python"
            },
            {
              "p": "Read the second signature aloud: it takes a list of strings and a prefix, and it returns either a string or `None`. The `str | None` part is the most useful hint you will write. It forces the caller to deal with the missing case instead of crashing later on `None`."
            },
            {
              "h": "Classes and dataclasses"
            },
            {
              "p": "A class bundles data with the functions that act on it. Most classes you write in application code are mainly data holders, and for those Python gives you `@dataclass`. It writes the constructor, a readable `repr` and equality checks for you."
            },
            {
              "code": "from dataclasses import dataclass, field\n\n@dataclass\nclass Message:\n    role: str            # \"user\" or \"assistant\"\n    content: str\n    tokens: int = 0\n\n@dataclass\nclass Conversation:\n    messages: list[Message] = field(default_factory=list)\n\n    def add(self, role: str, content: str) -> None:\n        self.messages.append(Message(role, content))\n\n    def last(self) -> Message | None:\n        return self.messages[-1] if self.messages else None",
              "lang": "python"
            },
            {
              "p": "Worked example: you are building a chat log. `Message` is pure data, so a dataclass fits. `Conversation` holds a list and adds two small methods. Notice `field(default_factory=list)`. Each conversation gets its own new list. If you wrote `messages: list = []`, the dataclass would refuse it, because a shared mutable default is a classic bug."
            },
            {
              "h": "When to use what"
            },
            {
              "ul": [
                "A plain function when there is no state to keep. Most code should be functions.",
                "A dataclass for internal data you create yourself and trust.",
                "A Pydantic model for data that comes from outside: an HTTP request, a config file, an LLM's JSON. You will meet it in chapter 3.",
                "A regular class when an object owns a resource or has real behaviour, such as an API client."
              ]
            },
            {
              "tip": "The mutable default trap also hits plain functions. `def add(item, items=[])` reuses the same list on every call. Use `items: list[str] | None = None` and create the list inside the function."
            },
            {
              "key": "Type hints document intent and let tools catch bugs early; use dataclasses for trusted internal data and keep most logic in small functions."
            }
          ]
        },
        {
          "kind": "read",
          "title": "CS50P, sprint path: weeks 0–6 and 8 with their problem sets",
          "url": "https://cs50.harvard.edu/python/",
          "source": "Harvard",
          "minutes": 1800,
          "res": 12,
          "why": "Your main structured course if Python is new to you. Watch weeks 0 to 6 (functions through file I/O) and week 8 (object-oriented programming), and do every problem set: the auto-grader is the point. Skip week 7 (regular expressions), week 9 and the final project; the Notes API in this course is your final project."
        },
        {
          "kind": "read",
          "title": "Type hints cheat sheet",
          "url": "https://mypy.readthedocs.io/en/stable/cheat_sheet_py3.html",
          "source": "mypy docs",
          "minutes": 30,
          "res": 13,
          "why": "One page with every annotation you will meet in LLM SDKs and Pydantic. Read the sections on built-in types, functions, classes and `Optional`/union types. Skim the rest and come back when you see an unfamiliar annotation."
        },
        {
          "kind": "lesson",
          "title": "Comprehensions and generators",
          "minutes": 7,
          "body": [
            {
              "p": "A lot of AI engineering is reshaping data: filter a list of documents, map records to prompts, count labels. Python has two compact tools for this. Comprehensions build a collection in one expression. Generators produce values one at a time, only when asked."
            },
            {
              "h": "Comprehensions"
            },
            {
              "p": "A list comprehension reads like a sentence: give me this expression, for each item, if a condition holds. Dict and set comprehensions use the same shape with braces."
            },
            {
              "code": "docs = [{\"id\": 1, \"text\": \"hello\", \"lang\": \"en\"},\n        {\"id\": 2, \"text\": \"\", \"lang\": \"en\"},\n        {\"id\": 3, \"text\": \"hola\", \"lang\": \"es\"}]\n\nnon_empty = [d for d in docs if d[\"text\"].strip()]\nby_id = {d[\"id\"]: d[\"text\"] for d in non_empty}\nlangs = {d[\"lang\"] for d in docs}          # a set: {\"en\", \"es\"}",
              "lang": "python"
            },
            {
              "p": "The first line keeps only documents with real text. The second builds a lookup table from id to text. The third collects the distinct languages. Each one replaces three or four lines of loop with one line that says what you want."
            },
            {
              "p": "Stop when it stops being readable. A comprehension with two `for` clauses and an `if` is about the limit. If you need a `try`, several steps or side effects such as printing, write a normal loop."
            },
            {
              "h": "Generators"
            },
            {
              "p": "A comprehension builds the whole list in memory. A generator builds nothing up front. It hands out one value each time the caller asks, and pauses in between. You write one with `yield` instead of `return`."
            },
            {
              "code": "import json\nfrom collections.abc import Iterator\n\ndef read_jsonl(path: str) -> Iterator[dict]:\n    with open(path, encoding=\"utf-8\") as f:\n        for line in f:\n            if line.strip():\n                yield json.loads(line)\n\ntotal = sum(1 for row in read_jsonl(\"chats.jsonl\") if row[\"role\"] == \"user\")",
              "lang": "python"
            },
            {
              "p": "Worked example: you have a 5 GB file of chat logs, one JSON object per line. Loading it into a list could exhaust your memory. The generator reads one line, yields one dict, and waits. The last line counts user messages with a generator expression, which is a comprehension in round brackets. Memory stays flat no matter how big the file is."
            },
            {
              "p": "You will see this pattern again when you stream tokens from a language model. The SDK gives you an iterator, and you loop over chunks as they arrive instead of waiting for the full reply."
            },
            {
              "h": "The trade-offs"
            },
            {
              "ul": [
                "A list can be indexed, measured with `len` and looped over many times. A generator cannot.",
                "A generator is lazy, so it saves memory and can start producing results immediately.",
                "Use a list when the data is small and you need it more than once. Use a generator for large or endless streams."
              ]
            },
            {
              "tip": "A generator is used up after one pass. If you loop over it a second time you get nothing, with no error. If you need the values twice, convert it with `list(...)` once, or call the generator function again."
            },
            {
              "key": "Use comprehensions for short, readable transformations and generators when data is large or arrives as a stream."
            }
          ]
        },
        {
          "kind": "video",
          "title": "Python Tutorial: Generators - How to use them and the benefits you receive",
          "youtubeId": "bD05uGo_sVI",
          "channel": "Corey Schafer",
          "minutes": 11,
          "why": "A clear walk-through of `yield`, generator expressions and the memory savings, measured live. Watch it all; the comparison with list building near the end is the part to remember."
        },
        {
          "kind": "lesson",
          "title": "Exceptions and context managers",
          "minutes": 8,
          "body": [
            {
              "p": "Real systems fail. Networks drop, files are missing, an LLM returns broken JSON. Python reports these failures with exceptions. Your job is to catch the ones you can handle, let the rest surface, and always clean up after yourself."
            },
            {
              "h": "Catch what you can handle"
            },
            {
              "code": "import json\n\nclass BadModelOutput(Exception):\n    \"\"\"The model returned something we could not parse.\"\"\"\n\ndef parse_reply(raw: str) -> dict:\n    try:\n        data = json.loads(raw)\n    except json.JSONDecodeError as e:\n        raise BadModelOutput(f\"not JSON: {raw[:80]!r}\") from e\n    if \"answer\" not in data:\n        raise BadModelOutput(\"missing 'answer' key\")\n    return data",
              "lang": "python"
            },
            {
              "p": "This function catches one specific error, `JSONDecodeError`, and turns it into an error that means something in your application. The `from e` keeps the original error attached, so the traceback shows both. A caller can now write `except BadModelOutput` and retry the model call, while other bugs still crash loudly."
            },
            {
              "p": "The full statement has four parts. `try` holds the risky code. `except` handles a named error. `else` runs only if nothing failed. `finally` runs no matter what, which makes it the place for cleanup."
            },
            {
              "h": "Context managers"
            },
            {
              "p": "Cleanup is easy to forget, especially when an error jumps out of the middle of your code. A context manager, used with the `with` statement, guarantees it. When the block ends, normally or by an exception, the manager closes the file, releases the connection or rolls back the transaction."
            },
            {
              "code": "import time\nfrom contextlib import contextmanager\n\n@contextmanager\ndef timer(label: str):\n    start = time.perf_counter()\n    try:\n        yield\n    finally:\n        print(f\"{label}: {time.perf_counter() - start:.2f}s\")\n\nwith timer(\"embed batch\"):\n    vectors = embed(texts)   # runs inside the timer",
              "lang": "python"
            },
            {
              "p": "Worked example: you want to log how long each model call takes. The `@contextmanager` decorator turns a generator into a context manager. Code before `yield` runs on entry, code after it runs on exit. Because the exit code sits in `finally`, the time is printed even if `embed` raises."
            },
            {
              "p": "You already use context managers: `with open(...)` closes files, and `with httpx.Client() as client` closes network connections. In async code the same idea is written `async with`."
            },
            {
              "h": "Common mistakes"
            },
            {
              "ul": [
                "A bare `except:` or `except Exception: pass` hides real bugs. You end up with silent wrong answers instead of a clear crash.",
                "Catching too much in one `try`. Keep the `try` block to the one or two lines that can raise the error you expect.",
                "Returning `None` to signal failure. The caller forgets to check. Raise an exception instead."
              ]
            },
            {
              "tip": "Log the exception before you retry or convert it. In production, a swallowed error with no log line is the hardest bug to find."
            },
            {
              "key": "Catch specific exceptions you can act on, re-raise with context, and use `with` so cleanup always happens."
            }
          ]
        },
        {
          "kind": "video",
          "title": "Python Tutorial: Context Managers - Efficiently Managing Resources",
          "youtubeId": "-aKFBoZpiqA",
          "channel": "Corey Schafer",
          "minutes": 21,
          "why": "Shows both ways to write a context manager: a class with `__enter__`/`__exit__`, and the `@contextmanager` decorator. The first half is enough; the rest is a longer worked example."
        },
        {
          "kind": "read",
          "title": "CS50's Introduction to Programming with Python",
          "url": "https://cs50.harvard.edu/python/",
          "source": "Harvard",
          "minutes": 2400,
          "res": 0,
          "why": "The full course, if you want everything beyond the sprint path above. Optional, for depth: week 7 (regular expressions) is handy for text cleaning, and the final project is good practice. If you already did the sprint path, you can skip this."
        },
        {
          "kind": "read",
          "title": "Exercism Python track",
          "url": "https://exercism.org/tracks/python",
          "source": "Exercism",
          "minutes": 1200,
          "res": 1,
          "why": "Small exercises with optional mentor feedback, to turn knowing Python into writing it fluently. Do 10 to 20 exercises from the learning track, focused on lists, dicts, classes and exceptions. Request mentoring on two or three of them; the feedback on style is the real value."
        },
        {
          "kind": "read",
          "title": "Automate the Boring Stuff with Python",
          "url": "https://automatetheboringstuff.com/",
          "source": "Al Sweigart",
          "minutes": 900,
          "res": 11,
          "why": "Optional, for beginners who want friendly extra practice. Read the early chapters on flow control, functions, lists and dictionaries, then pick one project chapter (files or web scraping). Skip the GUI and spreadsheet automation chapters."
        }
      ],
      "quiz": [
        {
          "q": "You write `def add_tag(tag: str, tags: list[str] = []) -> list[str]` and append to `tags` inside. After three calls with different tags, every call returns all three tags. Why?",
          "options": [
            "The type hint makes `tags` a global list in the module",
            "The default list is created just once and shared by every call",
            "`append` saves the list inside the function's closure",
            "Python caches the return value of the first function call"
          ],
          "answer": 1,
          "explain": "Default values are evaluated once at definition time, so every call that uses the default shares one list. Use `None` as the default and create a new list inside. Type hints have no effect at runtime, so they cannot be the cause."
        },
        {
          "q": "A teammate annotates `def score(x: int) -> float` and someone calls `score(\"7\")`. What happens when the code runs?",
          "options": [
            "Python raises a TypeError at the call, because of the hint",
            "Python converts \"7\" to the integer 7 to match the hint",
            "The function runs with the string, hint or not",
            "Python prints a warning, then runs the function anyway"
          ],
          "answer": 2,
          "explain": "Plain Python ignores type hints when it runs. A type checker like mypy would flag the call before you run it. Automatic conversion is what Pydantic does, not plain functions."
        },
        {
          "q": "You need to count error lines in a 20 GB log file. Which approach fits best?",
          "options": [
            "`lines = f.readlines()`, then `len([l for l in lines if 'ERROR' in l])`",
            "`f.read().count('ERROR')` on the file's full contents as one string",
            "`{i: l for i, l in enumerate(f)}`, then count the values with 'ERROR'",
            "`sum(1 for line in f if 'ERROR' in line)`, reading from the open file"
          ],
          "answer": 3,
          "explain": "A generator expression reads one line at a time, so memory stays flat. `read()`, `readlines()` and a dict of every line would all try to hold 20 GB in memory."
        },
        {
          "q": "You call a function that returns a generator, loop over it to print the results, then loop over it again to save them. The save loop writes nothing and raises no error. What happened?",
          "options": [
            "The first loop exhausted the generator",
            "The generator was used outside a `with` block",
            "The second loop was missing an `await`",
            "The print loop closed the output file"
          ],
          "answer": 0,
          "explain": "A generator yields each value once. After the first full pass it is empty, and looping again silently does nothing. Convert to a list once, or call the generator function again."
        },
        {
          "q": "Your code wraps an entire 40-line function body in `try: ... except Exception: return None`. What is the main problem?",
          "options": [
            "It makes every call slower, because `try` blocks are costly",
            "It hides unrelated bugs behind a silent `None`",
            "It misses JSON errors, which `except Exception` doesn't catch",
            "It fails to run, since `except` blocks can't return `None`"
          ],
          "answer": 1,
          "explain": "Catching everything over a large block turns typos and logic bugs into silent `None`s. Catch the specific exception you expect around the one or two lines that raise it. Speed is not the issue, and `except Exception` does catch JSON errors, which is exactly why it hides too much."
        },
        {
          "q": "You write a `@contextmanager` that opens a database connection before `yield` and closes it after. The block inside `with` raises an error and the connection is never closed. What did you most likely forget?",
          "options": [
            "To use `async with` when opening the connection",
            "To return the connection rather than yield it",
            "To close the connection in a `finally` around the `yield`",
            "To catch the error inside the `with` block"
          ],
          "answer": 2,
          "explain": "If the body raises, the exception is thrown at the `yield`. Without `try/finally`, the code after `yield` never runs. Wrapping the `yield` in `try/finally` guarantees the cleanup."
        }
      ]
    },
    {
      "id": "c2",
      "title": "HTTP APIs and async concurrency",
      "summary": "How HTTP and JSON APIs work, why LLM calls are slow I/O, and how to run many of them at once with async Python and httpx, safely.",
      "topics": [
        1,
        3
      ],
      "outcomes": [
        "Read an HTTP exchange: method, headers, JSON body and status code",
        "Explain async versus threads for I/O-bound work",
        "Run many API calls concurrently with a concurrency cap, timeouts and retries"
      ],
      "steps": [
        {
          "kind": "lesson",
          "title": "HTTP, REST and JSON in one sitting",
          "minutes": 8,
          "body": [
            {
              "p": "Every model you call, every vector database and every tool your agent uses talks over HTTP. You need to read an HTTP exchange as easily as you read Python."
            },
            {
              "h": "A request and a response"
            },
            {
              "p": "A request has a **method**, a **URL**, **headers** and sometimes a **body**. The response has a **status code**, headers and a body. In APIs the body is almost always JSON: text that maps directly to Python dicts, lists, strings, numbers, booleans and `None`."
            },
            {
              "code": "POST /v1/notes HTTP/1.1\nHost: api.example.com\nAuthorization: Bearer sk-test-123\nContent-Type: application/json\n\n{\"title\": \"Ideas\", \"body\": \"Try smaller chunks\"}\n\nHTTP/1.1 201 Created\nContent-Type: application/json\n\n{\"id\": 42, \"title\": \"Ideas\", \"body\": \"Try smaller chunks\"}",
              "lang": "text"
            },
            {
              "p": "Read it top to bottom. The client asks to create a note, proves who it is with a bearer token, and sends JSON. The server answers 201 Created and returns the new note with its id."
            },
            {
              "h": "Methods and REST"
            },
            {
              "p": "REST is a convention: URLs name resources (nouns), and methods say what to do with them. `GET /notes/42` reads, `POST /notes` creates, `PUT` or `PATCH /notes/42` updates, and `DELETE /notes/42` removes. GET, PUT and DELETE are meant to be **idempotent**: repeating them has the same effect as doing them once. POST is not. That matters when you retry, because retrying a POST can create a duplicate."
            },
            {
              "h": "Status codes you must know"
            },
            {
              "ul": [
                "2xx success: 200 OK, 201 Created, 204 No Content.",
                "4xx your fault: 400 bad request, 401 not authenticated (missing or wrong key), 403 authenticated but not allowed, 404 not found, 422 well-formed but invalid data, 429 too many requests.",
                "5xx their fault: 500 server error, 502 or 503 the service or a proxy in front of it is down or overloaded."
              ]
            },
            {
              "p": "The first digit tells you whether to retry. A 4xx will fail again with the same input, except 429, which means slow down and try later. A 5xx or a network timeout is often temporary and worth a retry."
            },
            {
              "h": "Calling an API with httpx"
            },
            {
              "code": "import httpx\n\nresp = httpx.post(\n    \"https://api.example.com/v1/notes\",\n    headers={\"Authorization\": f\"Bearer {api_key}\"},\n    json={\"title\": \"Ideas\", \"body\": \"Try smaller chunks\"},\n    timeout=10.0,\n)\nresp.raise_for_status()        # raises on 4xx/5xx\nnote = resp.json()             # dict",
              "lang": "python"
            },
            {
              "p": "The `json=` argument serialises your dict and sets the content type. `raise_for_status()` turns error codes into exceptions, so a failure cannot pass silently. Auth headers vary by provider: many use `Authorization: Bearer`, while Anthropic's API uses an `x-api-key` header. The official SDKs set these for you, but you will debug raw requests often."
            },
            {
              "tip": "Always set a timeout. Without one, a hung connection can block your program for a very long time. And never print or log full headers, because they contain your API key."
            },
            {
              "key": "Method plus URL says what you want, headers say who you are, the status code's first digit tells you whose fault a failure is and whether to retry."
            }
          ]
        },
        {
          "kind": "lesson",
          "title": "Why async: most of your time is spent waiting",
          "minutes": 8,
          "body": [
            {
              "p": "A call to a language model often takes seconds. During that time your program does nothing but wait for bytes from the network. That is **I/O-bound** work. Work that keeps the processor busy, like resizing images or running a model locally, is **CPU-bound**. The tools for each are different."
            },
            {
              "h": "The worked example"
            },
            {
              "p": "You need to summarise three documents. Each model call takes about two seconds. Run them one after another and you wait six seconds. But the waits do not depend on each other. If you start all three and then wait, you finish in about two seconds. Concurrency is about overlapping the waiting."
            },
            {
              "code": "import asyncio\nimport httpx\n\nasync def summarise(client: httpx.AsyncClient, text: str) -> str:\n    r = await client.post(\"/summarise\", json={\"text\": text})\n    r.raise_for_status()\n    return r.json()[\"summary\"]\n\nasync def main(docs: list[str]) -> list[str]:\n    async with httpx.AsyncClient(base_url=URL, timeout=30) as client:\n        return await asyncio.gather(*(summarise(client, d) for d in docs))\n\nsummaries = asyncio.run(main(docs))",
              "lang": "python"
            },
            {
              "h": "How async works"
            },
            {
              "p": "An `async def` function is a **coroutine**. Calling it does not run it; it creates a task-to-be. An **event loop**, started by `asyncio.run`, runs coroutines on a single thread. When a coroutine reaches `await` on something slow, such as a network read, it hands control back to the loop. The loop runs another coroutine that is ready. When the network data arrives, the first coroutine resumes where it paused."
            },
            {
              "p": "`asyncio.gather` starts several coroutines and waits for all of them, returning results in the same order you passed them in."
            },
            {
              "h": "Async versus threads"
            },
            {
              "p": "Threads can also overlap waiting. The operating system switches between threads whenever it likes. That is **preemptive** scheduling, and it means two threads can touch the same data at any moment, so you need locks. Each thread also costs memory. Async is **cooperative**: a coroutine only gives up control at an `await`, so the switch points are visible in your code, and one thread can juggle thousands of open connections cheaply."
            },
            {
              "p": "In standard CPython, the global interpreter lock means only one thread runs Python code at a time, so threads do not speed up CPU-bound Python either. For CPU-heavy work you use processes, or libraries that do the heavy lifting outside Python. A free-threaded build of Python exists, but it is not the default, and it does not change the advice for I/O."
            },
            {
              "ul": [
                "Many network calls, one process: async.",
                "A blocking library with no async version: threads, for example `asyncio.to_thread`.",
                "Heavy computation in Python: processes."
              ]
            },
            {
              "tip": "One blocking call inside an `async def` freezes everything. `time.sleep`, the `requests` library or a synchronous database driver stop the event loop, so every other task stalls too. Use `await asyncio.sleep`, httpx's `AsyncClient` and async drivers, or push the blocking call to a thread."
            },
            {
              "key": "Async overlaps waiting on one thread with explicit switch points; it is the right default for many slow network calls, while CPU-heavy work needs processes."
            }
          ]
        },
        {
          "kind": "read",
          "title": "FastAPI: Concurrency and async / await",
          "url": "https://fastapi.tiangolo.com/async/",
          "source": "FastAPI docs",
          "minutes": 30,
          "res": 14,
          "why": "The clearest plain-language explanation of async for I/O-bound work. Read it all, including the burger analogy, and pay attention to the section on when to use `def` versus `async def` in FastAPI. You can skip the very technical details at the end."
        },
        {
          "kind": "lesson",
          "title": "Concurrency with limits: semaphores, timeouts and retries",
          "minutes": 9,
          "body": [
            {
              "p": "Starting 500 model calls at once with `gather` works on your laptop for three documents. In real life it gets you rate-limited, fills your logs with 429 errors and may get your key throttled. Production concurrency needs three guards: a cap on how many calls run at once, timeouts, and retries with backoff."
            },
            {
              "h": "Cap concurrency with a semaphore"
            },
            {
              "p": "An `asyncio.Semaphore(10)` is a counter with ten slots. A task takes a slot with `async with sem:` and gives it back when the block ends. The eleventh task waits until a slot frees up. You still create all the tasks at once, but only ten talk to the server at any moment."
            },
            {
              "h": "Retry only what can succeed later"
            },
            {
              "p": "Retry network errors, timeouts, 429 and 5xx responses. Do not retry 400, 401, 403, 404 or 422: the same request will fail the same way. Wait longer between each attempt, which is **exponential backoff**, and add a little randomness, called **jitter**, so a thousand clients do not all retry in the same millisecond. If the server sends a `Retry-After` header, respect it."
            },
            {
              "code": "import asyncio, random\nimport httpx\n\nRETRYABLE = {429, 500, 502, 503, 504}\n\nasync def fetch(client: httpx.AsyncClient, sem: asyncio.Semaphore,\n                url: str, attempts: int = 4) -> str | None:\n    async with sem:\n        for i in range(attempts):\n            try:\n                r = await client.get(url)\n                if r.status_code not in RETRYABLE:\n                    r.raise_for_status()\n                    return r.text\n            except httpx.TransportError:      # timeouts, connection errors\n                pass\n            await asyncio.sleep(2 ** i + random.random())\n    return None\n\nasync def main(urls: list[str]) -> list[str | None]:\n    sem = asyncio.Semaphore(10)\n    async with httpx.AsyncClient(timeout=10.0) as client:\n        return await asyncio.gather(*(fetch(client, sem, u) for u in urls))",
              "lang": "python"
            },
            {
              "p": "Walk through it. One `AsyncClient` is shared by every task, so connections are reused instead of reopened. The client has a ten-second timeout. Each fetch takes a semaphore slot, tries up to four times, and sleeps about one, two, then four seconds between attempts. A 404 goes to `raise_for_status` and fails immediately, because waiting will not fix it."
            },
            {
              "h": "gather or TaskGroup?"
            },
            {
              "p": "With plain `gather`, if one task raises, `gather` raises that error but the other tasks keep running in the background. `asyncio.TaskGroup`, available since Python 3.11, cancels the remaining tasks when one fails, which is safer when the results only make sense together. Use `gather(..., return_exceptions=True)` when you want every result and will handle failures one by one, as in a batch job."
            },
            {
              "tip": "Do not create a new `AsyncClient` per request. Each new client opens new connections and repeats the TLS handshake. Create one client per job or per app and pass it around. In real projects, a library such as `tenacity` can handle the retry loop for you."
            },
            {
              "key": "Share one client, cap concurrency with a semaphore, set timeouts, and retry only timeouts, 429 and 5xx with exponential backoff and jitter."
            }
          ]
        },
        {
          "kind": "read",
          "title": "HTTPX: async client (read the Quickstart first)",
          "url": "https://www.python-httpx.org/async/",
          "source": "HTTPX docs",
          "minutes": 45,
          "res": 15,
          "why": "Read the Quickstart page first for requests, JSON, headers and status codes, then the Async Support page. Focus on `AsyncClient`, using it with `async with`, and why one shared client beats many. Also open the Timeouts page from the sidebar. Skip the sections on alternative async backends."
        },
        {
          "kind": "video",
          "title": "Next-Level Concurrent Programming In Python With Asyncio",
          "youtubeId": "GpqAQxH1Afc",
          "channel": "ArjanCodes",
          "minutes": 19,
          "why": "A practical tour of `asyncio`: turning sequential I/O into concurrent I/O, `gather`, and wrapping blocking code. Watch for the moment the timing drops when the calls overlap."
        },
        {
          "kind": "read",
          "title": "Async IO in Python",
          "url": "https://realpython.com/async-io-python/",
          "source": "Real Python",
          "minutes": 360,
          "res": 4,
          "why": "Optional, for depth: a long walkthrough of the event loop, coroutines and async patterns. Read the sections on the async/await syntax and on the event loop; skim the historical background. Real Python's guide to type checking is also worth a later read."
        },
        {
          "kind": "practice",
          "ex": 0,
          "title": "Fetch 50 URLs concurrently with httpx, a semaphore and retries",
          "brief": "Build the pattern you will reuse for every batch of LLM calls: many requests, bounded concurrency, timeouts and retries, with timing to prove it works.",
          "steps": [
            "Create a project with `uv init fetcher` and add httpx with `uv add httpx`.",
            "Make a list of 50 URLs. Use a test service such as httpbin.org: mix `/delay/1`, `/status/200`, `/status/503` and `/status/404` endpoints so some calls are slow and some fail.",
            "Write a sequential version with a sync `httpx.Client` and time it with `time.perf_counter()`.",
            "Write an async version: one shared `httpx.AsyncClient(timeout=10)`, an `asyncio.Semaphore(10)`, and `asyncio.gather` over all URLs.",
            "Add retries for timeouts, 429 and 5xx with exponential backoff and jitter. Make 404 fail immediately without retrying.",
            "Print a summary: total time, number of successes, number of failures by status code, and the number of retries performed.",
            "Change the semaphore to 1, 5 and 25 and record how total time changes."
          ],
          "check": [
            {
              "q": "In your run, the URLs returning 404 should fail quickly while the 503 ones take longer. Why?",
              "options": [
                "404 responses have smaller bodies, so they download faster",
                "httpx caches 404s, so later attempts are instant",
                "The semaphore lets 404s through ahead of the slower 503s",
                "404 isn't retried, while 503 goes through several backoff waits"
              ],
              "answer": 3,
              "explain": "Your retry policy treats 503 as temporary and waits between attempts. A 404 will never succeed, so the code raises immediately. If 404s were slow too, your retry set is wrong."
            },
            {
              "q": "With the semaphore set to 1, how did the async version's total time compare with the sequential version?",
              "options": [
                "Roughly the same: one request runs at a time",
                "Much faster, because async avoids waiting on the network",
                "About twice as slow, because of event loop overhead",
                "It failed, because a semaphore needs at least two slots"
              ],
              "answer": 0,
              "explain": "A semaphore of 1 serialises the requests, so you lose the overlap that made async fast. That is the evidence that the cap, not `async` itself, controls throughput."
            }
          ]
        }
      ],
      "quiz": [
        {
          "q": "Your batch job calls an LLM API for 2,000 documents with `asyncio.gather` and no limit. After a few seconds most calls fail with 429. What is the best fix?",
          "options": [
            "Switch to threads, which the API limits separately",
            "Retry each failed request at once until all of them have succeeded",
            "Cap concurrency with a semaphore and retry 429s with backoff",
            "Raise the client timeout so the API has more time for each request"
          ],
          "answer": 2,
          "explain": "429 means too many requests. Fewer requests in flight plus spaced-out retries (exponential backoff that respects Retry-After) fixes it. Immediate retries make it worse, threads hit the same limit, and a longer timeout does not reduce the request rate."
        },
        {
          "q": "Inside an `async def` FastAPI endpoint, a teammate calls `requests.get(url)` to fetch a webpage. Under load, all endpoints become slow, even ones that do not fetch anything. Why?",
          "options": [
            "`requests` blocks the event loop they all share",
            "`requests` uses up the connection pool that FastAPI shares",
            "FastAPI starts a new process for each call to `requests`",
            "The GIL stops async code from making several network calls"
          ],
          "answer": 0,
          "explain": "A blocking call in a coroutine never yields to the event loop, so no other task runs until it returns. Use httpx's `AsyncClient`, or a plain `def` endpoint, which FastAPI runs in a thread pool."
        },
        {
          "q": "Which of these responses should your client retry?",
          "options": [
            "401 Unauthorized",
            "422 Unprocessable Entity",
            "404 Not Found",
            "503 Service Unavailable"
          ],
          "answer": 3,
          "explain": "503 means the server is temporarily unable to handle the request; it may succeed later. 401, 404 and 422 depend on your request, so the same request will fail again."
        },
        {
          "q": "You need to resize 10,000 images in pure Python code. Which approach speeds this up most?",
          "options": [
            "asyncio with a semaphore set to 50",
            "A `ProcessPoolExecutor` across CPU cores",
            "A `ThreadPoolExecutor` with 50 threads",
            "An `httpx.AsyncClient` with a connection pool"
          ],
          "answer": 1,
          "explain": "This is CPU-bound. Async only helps while waiting on I/O, and in standard CPython threads do not run Python code in parallel. Processes use several CPU cores."
        },
        {
          "q": "A client retries a timed-out `POST /orders` and the customer is charged twice. What concept did the client ignore?",
          "options": [
            "POST isn't idempotent, so a retry can repeat the charge",
            "POST needs a JSON body, which the retry left out",
            "A timeout means that the server never received the request",
            "Retries are safe over HTTP/2, which the client didn't use"
          ],
          "answer": 0,
          "explain": "A timeout does not tell you whether the server processed the request. Repeating a non-idempotent POST can repeat the action. APIs solve this with idempotency keys; your client should not retry POSTs blindly."
        },
        {
          "q": "Your code creates `httpx.AsyncClient()` inside the function that makes each of 500 requests. What is the main cost?",
          "options": [
            "Requests leave in random order, so responses get mixed up",
            "The semaphore no longer limits how many requests run at once",
            "Each request opens a new connection and repeats the handshake",
            "httpx limits the number of clients, so later requests have to wait"
          ],
          "answer": 2,
          "explain": "A client holds a connection pool. Sharing one client lets requests reuse open connections. Creating one per request throws that away and adds latency to every call."
        },
        {
          "q": "Your API returns 403 for a request that includes a valid API key. What does that most likely mean?",
          "options": [
            "The key is missing from the request headers",
            "The server crashed while checking the key",
            "The key is valid but lacks permission for this action",
            "The key has sent too many requests this minute"
          ],
          "answer": 2,
          "explain": "401 means the server does not know who you are. 403 means it knows and says no: check permissions, scopes or which project the key belongs to. Too many requests is 429; a crash is 5xx."
        }
      ]
    },
    {
      "id": "c3",
      "title": "Pydantic and FastAPI",
      "summary": "Validate data at the edges with Pydantic, then build a typed web API with FastAPI: routes, dependencies, settings, background tasks and streaming.",
      "topics": [
        2,
        4
      ],
      "outcomes": [
        "Define Pydantic models that validate requests, config and LLM output",
        "Build FastAPI endpoints with correct status codes, response models and errors",
        "Use dependency injection for settings, database sessions and auth",
        "Stream model output to a client with server-sent events"
      ],
      "steps": [
        {
          "kind": "lesson",
          "title": "Pydantic: validate data at the boundary",
          "minutes": 8,
          "body": [
            {
              "p": "Data from outside your program cannot be trusted. A user sends a string where you expected a number. A config file is missing a key. A language model returns JSON with a field misspelled. Pydantic turns a class with type hints into a validator: data goes in, and either a correct, typed object comes out or you get a clear error."
            },
            {
              "code": "from pydantic import BaseModel, Field, ValidationError, field_validator\n\nclass NoteIn(BaseModel):\n    title: str = Field(min_length=1, max_length=200)\n    body: str = \"\"\n    tags: list[str] = []\n    priority: int = Field(default=3, ge=1, le=5)\n\n    @field_validator(\"tags\")\n    @classmethod\n    def lowercase_tags(cls, v: list[str]) -> list[str]:\n        return [t.strip().lower() for t in v]\n\nnote = NoteIn.model_validate({\"title\": \"Ideas\", \"priority\": \"2\", \"tags\": [\" RAG \"]})\nprint(note.priority, note.tags)      # 2 ['rag']\n\ntry:\n    NoteIn.model_validate({\"title\": \"\", \"priority\": 9})\nexcept ValidationError as e:\n    print(e.errors())                # two errors, each with a field path and message",
              "lang": "python"
            },
            {
              "p": "Walk through the example. `Field` adds constraints: a title between 1 and 200 characters, a priority from 1 to 5. The validator cleans tags. The first call passes the string \"2\" for priority, and Pydantic converts it to the integer 2. The second call fails twice, and the error lists both problems with the field names. You did not write a single `if` statement."
            },
            {
              "h": "The methods you will use"
            },
            {
              "ul": [
                "`Model.model_validate(dict)` builds and validates from a dict.",
                "`Model.model_validate_json(text)` parses and validates a JSON string in one step. This is how you check LLM output.",
                "`obj.model_dump()` turns the object back into a dict; `obj.model_dump_json()` gives a JSON string.",
                "`Model.model_json_schema()` produces a JSON Schema, which is what structured-output features in LLM APIs expect."
              ]
            },
            {
              "h": "Why this matters for AI work"
            },
            {
              "p": "Pydantic appears everywhere in this field. FastAPI uses it to validate requests. pydantic-settings uses it to load configuration. LLM SDKs and agent frameworks use Pydantic models to describe tool inputs and structured outputs. Learn it once and you can read all of them."
            },
            {
              "h": "Trade-offs"
            },
            {
              "p": "By default Pydantic runs in a lenient mode and converts compatible values, such as \"2\" to 2. That is friendly for web forms but can hide sloppy input. You can switch a model or a field to strict mode when you want exact types. Pydantic models also cost a little more than dataclasses to create, which only matters in very hot loops."
            },
            {
              "p": "One more pattern you will use constantly: nested models. A `Conversation` model can hold a `list[Message]` field, and Pydantic validates every message inside it. Errors then report a path such as `messages.3.role`, so you know exactly which item in a long list was wrong."
            },
            {
              "tip": "Code written for Pydantic version 1 uses `.dict()`, `.parse_obj()` and `@validator`. Version 2 renamed them to `model_dump`, `model_validate` and `@field_validator`. If a tutorial uses the old names, it is out of date."
            },
            {
              "key": "Put a Pydantic model at every boundary where data enters your system, so the rest of your code can trust its types."
            }
          ]
        },
        {
          "kind": "read",
          "title": "Pydantic: models",
          "url": "https://pydantic.dev/docs/validation/latest/concepts/models/",
          "source": "Pydantic docs",
          "minutes": 120,
          "res": 6,
          "why": "Read Basic model usage, Validating data, Nested models and Error handling. Look at how `model_validate` and `model_dump` behave. Skip generic models, dynamic model creation and RootModel for now."
        },
        {
          "kind": "video",
          "title": "Why Python Needs Pydantic for Real Applications",
          "youtubeId": "502XOB0u8OY",
          "channel": "ArjanCodes",
          "minutes": 14,
          "why": "Field validation, model validation, custom serialisation and the FastAPI connection in one tour. Watch the field and model validation sections closely; they mirror what you will write for the Notes API."
        },
        {
          "kind": "lesson",
          "title": "FastAPI: routes, bodies, responses and errors",
          "minutes": 9,
          "body": [
            {
              "p": "FastAPI is the most common way to put a Python AI feature behind an HTTP endpoint. You write normal functions with type hints, and FastAPI uses those hints to parse the request, validate it with Pydantic, convert the result to JSON and generate interactive documentation."
            },
            {
              "code": "from fastapi import FastAPI, HTTPException, status\nfrom pydantic import BaseModel, Field\n\napp = FastAPI()\n\nclass NoteIn(BaseModel):\n    title: str = Field(min_length=1)\n    body: str = \"\"\n\nclass NoteOut(NoteIn):\n    id: int\n\nNOTES: dict[int, NoteOut] = {}\n\n@app.post(\"/notes\", status_code=status.HTTP_201_CREATED)\ndef create_note(data: NoteIn) -> NoteOut:\n    note = NoteOut(id=len(NOTES) + 1, **data.model_dump())\n    NOTES[note.id] = note\n    return note\n\n@app.get(\"/notes/{note_id}\")\ndef get_note(note_id: int) -> NoteOut:\n    if note_id not in NOTES:\n        raise HTTPException(status_code=404, detail=\"Note not found\")\n    return NOTES[note_id]\n\n@app.get(\"/notes\")\ndef list_notes(limit: int = 20, q: str | None = None) -> list[NoteOut]:\n    notes = [n for n in NOTES.values() if q is None or q in n.title]\n    return notes[:limit]",
              "lang": "python"
            },
            {
              "p": "Read how FastAPI decides where each value comes from. `note_id` appears in the path, so it is a **path parameter**, and FastAPI converts it to an int. `limit` and `q` are not in the path and are simple types, so they are **query parameters**: `/notes?limit=5&q=rag`. `data: NoteIn` is a Pydantic model, so it is read from the **JSON body**."
            },
            {
              "h": "Responses and status codes"
            },
            {
              "p": "The return type, here `NoteOut`, is the response model. FastAPI validates your output against it and filters out any field the model does not declare. That protects you from leaking internal fields, such as a password hash, by accident. Creating a resource returns 201. A missing resource raises `HTTPException` with 404. If the client sends a body that does not match `NoteIn`, FastAPI answers 422 automatically with details of each error."
            },
            {
              "p": "Run the app with `fastapi dev main.py` and open `/docs`. You get a page where you can call every endpoint by hand. It is generated from your types, so it never goes out of date."
            },
            {
              "h": "def or async def?"
            },
            {
              "p": "FastAPI accepts both. A plain `def` endpoint runs in a thread pool, so blocking code inside it is fine. An `async def` endpoint runs on the event loop, so everything inside must be awaitable and non-blocking. Use `async def` when you call async libraries such as httpx's `AsyncClient` or an async LLM SDK. Use `def` when your libraries are synchronous."
            },
            {
              "p": "Worked example: a client sends `{\"title\": \"\"}` to `POST /notes` with a `min_length=1` constraint on the title. Your function is never called. FastAPI answers 422 with a JSON list that names the `title` field and the broken rule. Your endpoint code only ever sees valid data, which keeps it short."
            },
            {
              "tip": "Use separate input and output models. The client should not send `id` or `created_at`, and you should not return internal fields. One shared model for both directions is a common source of bugs and leaks."
            },
            {
              "key": "In FastAPI, type hints define the API: path, query and body parameters, validation, response shape and the docs page all come from them."
            }
          ]
        },
        {
          "kind": "read",
          "title": "FastAPI tutorial, sprint path",
          "url": "https://fastapi.tiangolo.com/tutorial/first-steps/",
          "source": "FastAPI docs",
          "minutes": 150,
          "res": 16,
          "why": "Read only these pages, in order: First Steps, Path Parameters, Query Parameters, Request Body, Response Model, Handling Errors, Dependencies and Testing. Type out the examples and run them. Everything else in the tutorial can wait."
        },
        {
          "kind": "video",
          "title": "Python FastAPI Tutorial: Build a REST API in 15 Minutes",
          "youtubeId": "iWS9ogMPOI0",
          "channel": "pixegami",
          "minutes": 15,
          "why": "A fast, hands-on build of a small REST API with path and query parameters, Pydantic models and the auto-generated docs. Useful to see the whole loop once before you build your own."
        },
        {
          "kind": "lesson",
          "title": "Dependencies, settings and secrets",
          "minutes": 8,
          "body": [
            {
              "p": "Most endpoints need the same things: a database session, the app's settings, the current user. FastAPI's **dependency injection** lets you write each of these once, as a function, and ask for it in any endpoint with `Depends`."
            },
            {
              "h": "Settings with pydantic-settings"
            },
            {
              "p": "Configuration and secrets, such as API keys and database URLs, belong in environment variables, never in code. `pydantic-settings` reads them into a typed, validated object. In development it can also read a `.env` file that git ignores."
            },
            {
              "code": "from functools import lru_cache\nfrom typing import Annotated\nfrom fastapi import Depends, FastAPI, Header, HTTPException\nfrom pydantic import SecretStr\nfrom pydantic_settings import BaseSettings, SettingsConfigDict\n\nclass Settings(BaseSettings):\n    model_config = SettingsConfigDict(env_file=\".env\")\n    database_url: str\n    llm_api_key: SecretStr\n    service_key: SecretStr      # the key clients must send to call this API\n    max_tokens: int = 1024\n\n@lru_cache\ndef get_settings() -> Settings:\n    return Settings()\n\nSettingsDep = Annotated[Settings, Depends(get_settings)]\n\ndef require_api_key(x_api_key: Annotated[str, Header()], settings: SettingsDep) -> None:\n    if x_api_key != settings.service_key.get_secret_value():\n        raise HTTPException(status_code=401, detail=\"Invalid API key\")\n\napp = FastAPI()\n\n@app.get(\"/health\", dependencies=[Depends(require_api_key)])\ndef health(settings: SettingsDep) -> dict:\n    return {\"ok\": True, \"max_tokens\": settings.max_tokens}",
              "lang": "python"
            },
            {
              "p": "Walk through it. `Settings` declares what the app needs. If `DATABASE_URL` is missing, the app fails at startup with a clear error instead of failing on the first request. `SecretStr` hides the key when the object is printed or logged; you call `get_secret_value()` only where you actually need it. `lru_cache` makes sure the settings are read once. `require_api_key` is a dependency that reads the `x-api-key` header and rejects bad requests before the endpoint runs."
            },
            {
              "p": "Every secret and setting your code reads appears in the `Settings` class. That makes the class a complete, checked list of what the app needs to run, which is exactly what a new teammate or a deployment script wants to know."
            },
            {
              "h": "Dependencies with cleanup"
            },
            {
              "p": "A dependency can `yield` instead of `return`. Code before the `yield` runs before the endpoint, and code after it runs once the response is done. This is how you open a database session per request and always close it, just like a context manager."
            },
            {
              "h": "Why this design pays off in tests"
            },
            {
              "p": "In tests you can replace any dependency: `app.dependency_overrides[get_settings] = lambda: Settings(database_url=\"sqlite://\", llm_api_key=\"test\")`. Your endpoints do not change; they just receive a different object. The same trick swaps a real LLM client for a fake one."
            },
            {
              "tip": "Commit a `.env.example` with every variable name and a placeholder value, and add `.env` to `.gitignore` before you create it. A key pushed to a public repository is found by scanners within minutes; deleting it in a later commit does not remove it from history, so you must revoke the key."
            },
            {
              "key": "Write shared needs as dependencies, load configuration with pydantic-settings from the environment, and keep every secret out of code and out of git."
            }
          ]
        },
        {
          "kind": "read",
          "title": "FastAPI: Settings and Environment Variables",
          "url": "https://fastapi.tiangolo.com/advanced/settings/",
          "source": "FastAPI docs",
          "minutes": 30,
          "res": 17,
          "why": "Read the sections on pydantic-settings, reading a `.env` file, settings in a dependency, and `lru_cache`. Also read the part on overriding settings in tests; you will need it for the Notes API."
        },
        {
          "kind": "practice",
          "ex": 4,
          "title": "Load API keys with pydantic-settings and keep them out of git",
          "brief": "Set up the secret-handling pattern every later project uses, and prove with git's own history that no secret was ever committed.",
          "steps": [
            "In a git repository, add `.env` to `.gitignore` and commit that change first.",
            "Run `uv add pydantic-settings` and create a `Settings` class with at least `llm_api_key: SecretStr` and `database_url: str`, reading from `.env`.",
            "Create `.env` with real or dummy values. Create `.env.example` with the same variable names and placeholder values, and commit only `.env.example`.",
            "Print `Settings()` in a script and confirm the key shows as `**********`. Then delete `DATABASE_URL` from `.env` and confirm the app fails at startup with a validation error naming the missing field.",
            "Run `git status` to confirm `.env` is untracked, then `git log -p` and search the output for your key (or run `git log -p | grep -i key`) to confirm no secret appears in any commit."
          ],
          "check": [
            {
              "q": "When you printed your Settings object, what did the API key field show, and why?",
              "options": [
                "The full key, because `print` bypasses Pydantic's checks",
                "Nothing, because `SecretStr` fields are left out of the repr",
                "A masked value, because `SecretStr` hides its content when printed",
                "An error, because `SecretStr` values can't be printed"
              ],
              "answer": 2,
              "explain": "SecretStr shows `**********` when printed or logged. You read the real value only with `get_secret_value()`. That stops keys from leaking into logs."
            },
            {
              "q": "You realise an old commit contains a real API key, and you delete the line in a new commit. Is the key now safe?",
              "options": [
                "Yes, since the latest commit no longer contains the key",
                "No, it's still in the git history, so the key has to be revoked",
                "Yes, provided that the repository has always been private",
                "Yes, if `.env` is also listed in the `.gitignore` file"
              ],
              "answer": 1,
              "explain": "Git keeps every past version, and `git log -p` shows the key in the old commit, including in every clone of a private repository. Treat any committed key as leaked: revoke it and issue a new one. Rewriting history is a second step, not a substitute."
            },
            {
              "q": "You removed `DATABASE_URL` from `.env`. When did the failure show up?",
              "options": [
                "When an endpoint first tried to use the database",
                "When a query returned nothing from an empty URL",
                "When the first test touched the database",
                "At startup, when `Settings()` was created"
              ],
              "answer": 3,
              "explain": "A required field with no default makes Pydantic raise as soon as Settings is built, with an error naming the missing field. Failing at startup is the point: config errors surface before any user hits them."
            }
          ]
        },
        {
          "kind": "lesson",
          "title": "Background tasks and streaming responses",
          "minutes": 8,
          "body": [
            {
              "p": "Two patterns show up in almost every AI backend. Sometimes you want to answer the client now and do some work afterwards. And sometimes you want to send the answer piece by piece as a model generates it, so the user is not staring at a spinner."
            },
            {
              "h": "Background tasks"
            },
            {
              "p": "FastAPI's `BackgroundTasks` runs a function after the response has been sent. It is ideal for small follow-up work: writing an analytics event, sending a notification, saving a conversation log."
            },
            {
              "code": "from fastapi import BackgroundTasks\n\ndef log_usage(user_id: str, tokens: int) -> None:\n    ...  # write a row to the usage table\n\n@app.post(\"/chat\")\nasync def chat(req: ChatIn, background: BackgroundTasks) -> ChatOut:\n    reply = await llm_reply(req.message)\n    background.add_task(log_usage, req.user_id, reply.tokens)\n    return reply",
              "lang": "python"
            },
            {
              "p": "Know the limits. The task runs in the same process as your API. If the server restarts, a pending task is lost, and long or heavy tasks compete with your requests for resources. For work that must not be lost or that takes minutes, such as indexing a thousand documents, use a real job queue with a separate worker process."
            },
            {
              "h": "Streaming with server-sent events"
            },
            {
              "p": "A language model produces text token by token. If you wait for the whole answer, a 20-second reply feels broken. Streaming sends each chunk as soon as it exists. The simplest web standard for this is **server-sent events**, or SSE: one long HTTP response with the content type `text/event-stream`, where each event is a line starting with `data:` followed by a blank line."
            },
            {
              "code": "from collections.abc import AsyncIterable\nfrom fastapi.sse import EventSourceResponse\nfrom pydantic import BaseModel\n\nclass Chunk(BaseModel):\n    text: str\n\n@app.get(\"/chat/stream\", response_class=EventSourceResponse)\nasync def chat_stream(q: str) -> AsyncIterable[Chunk]:\n    async for token in llm_stream(q):      # your async generator over model tokens\n        yield Chunk(text=token)",
              "lang": "python"
            },
            {
              "p": "Recent FastAPI versions, from 0.135, support SSE directly: you set `response_class=EventSourceResponse` and `yield` items. Each item is serialised to JSON and sent as one event. In older versions you build the same thing with `StreamingResponse`, an async generator that yields strings in the `data: ...` format, and the media type `text/event-stream`."
            },
            {
              "p": "On the client, browsers have a built-in `EventSource` object for SSE over GET. For POST requests with a body, which chat apps usually need, front ends read the streamed response with `fetch`. Many LLM provider APIs stream their own responses with SSE too, so you will both consume and produce this format."
            },
            {
              "h": "Common mistakes"
            },
            {
              "ul": [
                "Calling a blocking LLM client inside a streaming `async def` endpoint, which freezes every other request.",
                "A proxy or load balancer that buffers the response, so the client gets everything at the end. Check your hosting's streaming settings.",
                "Ignoring client disconnects: if the user closes the tab, stop generating, or you keep paying for tokens nobody reads."
              ]
            },
            {
              "key": "Use BackgroundTasks for small fire-and-forget work after the response, a real queue for heavy or must-not-lose work, and SSE to stream model output as it is generated."
            }
          ]
        },
        {
          "kind": "read",
          "title": "FastAPI tutorial",
          "url": "https://fastapi.tiangolo.com/tutorial/",
          "source": "FastAPI docs",
          "minutes": 480,
          "res": 5,
          "why": "The full user guide, as a reference once the sprint pages make sense. Read these next: Background Tasks, Server-Sent Events, SQL (Relational) Databases, Bigger Applications - Multiple Files, and Security - First Steps. Optional, for depth: the rest, when a project needs it."
        }
      ],
      "quiz": [
        {
          "q": "Your app asks an LLM for JSON with `answer` and `sources` fields. Sometimes `sources` is missing and your code crashes three functions later. What is the best fix?",
          "options": [
            "Wrap the whole pipeline in `try/except Exception` and log the error",
            "Validate the reply with Pydantic on arrival and retry on failure",
            "Give `sources` a default in each function that reads the value",
            "Parse with `json.loads` and check the keys in every function"
          ],
          "answer": 1,
          "explain": "Calling `Model.model_validate_json` at the boundary catches the bad output at the source, with a clear ValidationError you can act on, such as a retry. Catching everything hides the cause, and defaults or key checks scattered everywhere are repetitive and easy to miss."
        },
        {
          "q": "A client POSTs `{\"title\": 123}` to an endpoint whose body model declares `title: str = Field(min_length=1)`. What does FastAPI return?",
          "options": [
            "422, with an error that points at the title field",
            "500, with a traceback from the failed conversion",
            "201, with the title converted to the string \"123\"",
            "400, with an empty body and no field details"
          ],
          "answer": 0,
          "explain": "Request bodies that fail Pydantic validation get an automatic 422 listing each error and its field. Pydantic's lax mode converts a numeric string to an int, but it does not turn a number into a string, so this fails validation instead of reaching your code."
        },
        {
          "q": "Your `UserOut` response model lacks a `password_hash` field, but the database object you return has one. What does the client receive?",
          "options": [
            "The whole object, including the `password_hash`",
            "A 500 error, because the object has an extra field",
            "The object's declared fields, without the `password_hash`",
            "The `password_hash` as null, since it's undeclared"
          ],
          "answer": 2,
          "explain": "FastAPI validates and serialises the return value through the response model, keeping only declared fields. This is why separate output models are a safety feature."
        },
        {
          "q": "After each chat reply you need to re-index 500 documents, which takes several minutes. Where should this work run?",
          "options": [
            "Inside the endpoint, before it returns the reply",
            "In a FastAPI `BackgroundTasks` function",
            "In an `asyncio` task started by the endpoint",
            "In a job queue that a separate worker processes"
          ],
          "answer": 3,
          "explain": "Long, heavy work that must survive restarts belongs in a queue with workers. BackgroundTasks and asyncio tasks run in the API process, are lost on restart and compete with requests. Doing it in the endpoint makes users wait minutes."
        },
        {
          "q": "You want tests to use a fake LLM client instead of the real one. Your endpoints get the client through `Depends(get_llm)`. What do you do?",
          "options": [
            "Map `get_llm` to a fake in `app.dependency_overrides`",
            "Add an `if TESTING:` branch inside every LLM endpoint",
            "Edit `get_llm` to return the fake, then revert it later",
            "Monkeypatch the HTTP library so all calls are faked"
          ],
          "answer": 0,
          "explain": "Set `app.dependency_overrides[get_llm]` to a function that returns the fake client. That swaps the dependency for the whole app during the test, with no changes to endpoint code, and it is the main reason to fetch clients through dependencies."
        },
        {
          "q": "Your SSE endpoint works locally, but in production users see the whole reply appear at once after 20 seconds. What do you check first?",
          "options": [
            "Whether the model supports streaming for long replies",
            "Whether a proxy in front of the app buffers responses",
            "Whether the Pydantic response model has too many fields",
            "Whether the users' browsers can parse streamed JSON"
          ],
          "answer": 1,
          "explain": "If streaming works locally but arrives all at once in production, something between client and server is collecting the response before forwarding it. Check proxy and hosting buffering settings first."
        },
        {
          "q": "Which is the right place for your LLM API key in a FastAPI project?",
          "options": [
            "A constant in `config.py`, committed so teammates have it",
            "A query parameter that the client adds to each request",
            "An environment variable that's loaded into a `SecretStr` setting",
            "An `ENV` line in the Dockerfile, so every deploy has it"
          ],
          "answer": 2,
          "explain": "Secrets live in the environment (with `.env` git-ignored), are loaded and validated once by pydantic-settings, and are masked by SecretStr. Committed constants leak the key into git history, Dockerfile values are stored in the image, and query strings end up in logs."
        }
      ]
    },
    {
      "id": "c4",
      "title": "SQL and Postgres",
      "summary": "Query relational data with SELECT, JOIN and GROUP BY, make queries fast with indexes, and change a schema safely with migrations.",
      "topics": [
        5
      ],
      "outcomes": [
        "Write SELECT queries with filters, joins and aggregates",
        "Explain what an index does and when it is worth its cost",
        "Change a database schema with migrations and query it safely from Python"
      ],
      "steps": [
        {
          "kind": "lesson",
          "title": "Tables and SELECT: asking for sets of rows",
          "minutes": 7,
          "body": [
            {
              "p": "Nearly every AI product stores users, conversations, documents and usage in a relational database, and Postgres is the most common choice. Postgres can also store embeddings with the pgvector extension, which you will use in the retrieval course. So SQL is not optional."
            },
            {
              "h": "Tables, rows and keys"
            },
            {
              "p": "A table is like a spreadsheet with strict columns. Each column has a type, such as `integer`, `text`, `boolean` or `timestamptz` (a timestamp with time zone). Each row has a **primary key**, a unique id. A **foreign key** is a column that points at another table's primary key, which is how tables relate."
            },
            {
              "code": "CREATE TABLE users (\n  id         bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,\n  email      text NOT NULL UNIQUE,\n  created_at timestamptz NOT NULL DEFAULT now()\n);\n\nCREATE TABLE notes (\n  id         bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,\n  user_id    bigint NOT NULL REFERENCES users(id),\n  title      text NOT NULL,\n  archived   boolean NOT NULL DEFAULT false,\n  created_at timestamptz NOT NULL DEFAULT now()\n);",
              "lang": "sql"
            },
            {
              "h": "SELECT"
            },
            {
              "p": "SQL is **declarative**. You describe the rows you want, and the database decides how to find them. You do not write loops."
            },
            {
              "code": "SELECT id, title, created_at\nFROM notes\nWHERE user_id = 7\n  AND archived = false\n  AND title ILIKE '%rag%'\nORDER BY created_at DESC\nLIMIT 20;",
              "lang": "sql"
            },
            {
              "p": "Read it as a sentence: from the notes table, keep rows belonging to user 7 that are not archived and whose title contains 'rag' in any case, sort newest first, and give me the first 20, showing only three columns. The clauses are written in this order, but the database logically runs FROM first, then WHERE, then SELECT, then ORDER BY and LIMIT."
            },
            {
              "h": "NULL is not a value"
            },
            {
              "p": "NULL means unknown. Any comparison with NULL, even `NULL = NULL`, gives unknown rather than true, and WHERE drops rows that are not true. So `WHERE deleted_at = NULL` returns nothing, always. Write `WHERE deleted_at IS NULL`. Declaring columns `NOT NULL` whenever a value is required saves you from a whole class of bugs."
            },
            {
              "h": "Trade-offs and habits"
            },
            {
              "ul": [
                "Select only the columns you need. `SELECT *` is fine at the console but fragile in application code.",
                "Always pair LIMIT with ORDER BY. Without an order, which 20 rows you get is not defined.",
                "Push filtering into SQL instead of fetching everything and filtering in Python. The database is far better at it."
              ]
            },
            {
              "tip": "Use `timestamptz`, not `timestamp`, for moments in time. It stores an absolute instant, which saves you from time-zone bugs when servers and users are in different places."
            },
            {
              "key": "SQL describes the set of rows you want; filter, sort and limit in the database, and treat NULL with IS NULL."
            }
          ]
        },
        {
          "kind": "lesson",
          "title": "JOIN and GROUP BY: combining and summarising",
          "minutes": 8,
          "body": [
            {
              "p": "Real questions span tables and need totals. Which users wrote the most notes this week? How many tokens did each customer use? JOIN combines tables; GROUP BY summarises."
            },
            {
              "h": "JOIN"
            },
            {
              "p": "An **inner join** keeps only rows that match on both sides. A **left join** keeps every row from the left table and fills the right side with NULL where there is no match."
            },
            {
              "code": "-- every note with its author's email\nSELECT n.title, u.email\nFROM notes n\nJOIN users u ON u.id = n.user_id;\n\n-- every user, with their note count, including users with zero notes\nSELECT u.email, COUNT(n.id) AS note_count\nFROM users u\nLEFT JOIN notes n ON n.user_id = u.id\nGROUP BY u.email\nORDER BY note_count DESC;",
              "lang": "sql"
            },
            {
              "p": "Worked example: the second query answers 'how many notes does each user have?'. An inner join would silently drop users with no notes. The left join keeps them, with NULLs on the notes side. `COUNT(n.id)` counts only non-NULL ids, so those users get 0. `COUNT(*)` would count the row itself and wrongly give them 1."
            },
            {
              "h": "GROUP BY and HAVING"
            },
            {
              "p": "GROUP BY collapses rows that share the same values into one row per group, and aggregate functions, `COUNT`, `SUM`, `AVG`, `MIN` and `MAX`, compute one value per group. Every column in the SELECT must be either grouped or aggregated."
            },
            {
              "p": "WHERE filters rows **before** grouping. HAVING filters groups **after** aggregation. To find users with more than 100 notes created this year, you put the date condition in WHERE and `COUNT(*) > 100` in HAVING."
            },
            {
              "code": "SELECT user_id, COUNT(*) AS n\nFROM notes\nWHERE created_at >= '2026-01-01'\nGROUP BY user_id\nHAVING COUNT(*) > 100;",
              "lang": "sql"
            },
            {
              "h": "Common mistakes"
            },
            {
              "ul": [
                "A left join followed by a WHERE condition on the right table, such as `WHERE n.archived = false`. Rows with no match have NULL there, so WHERE removes them and the left join behaves like an inner join. Put that condition in the ON clause instead.",
                "Joining two one-to-many tables at once, for example notes and tags, and then summing. Rows multiply, and totals come out too large.",
                "Using HAVING for conditions that do not need an aggregate. It works but does extra work; use WHERE."
              ]
            },
            {
              "p": "Joins are also how you answer AI product questions. Token usage per customer is a join from usage events to accounts, then a GROUP BY on the account with a SUM of tokens. The same three ideas, join, group and filter, cover most analytics you will write."
            },
            {
              "tip": "When a total looks too big, run the query without GROUP BY and look at the raw joined rows. You will usually see duplicates from a join."
            },
            {
              "key": "Use LEFT JOIN when the left side must keep unmatched rows, filter rows with WHERE and groups with HAVING, and check joins for row multiplication."
            }
          ]
        },
        {
          "kind": "read",
          "title": "SQLBolt",
          "url": "https://sqlbolt.com/",
          "source": "SQLBolt",
          "minutes": 300,
          "res": 7,
          "why": "Interactive lessons in the browser. Do lessons 1 to 12 (queries, joins, NULLs, expressions, aggregates) and complete every exercise, then lessons 13 to 18 on inserting, updating, deleting and creating tables. Do not move on while an exercise is red: the practice is the value."
        },
        {
          "kind": "video",
          "title": "SQL Explained in 100 Seconds",
          "youtubeId": "zsjvFFKOm3c",
          "channel": "Fireship",
          "minutes": 3,
          "why": "A quick map of where SQL fits: tables, relations, queries and the main database systems. Watch it first if SQL is new to you, as orientation before SQLBolt."
        },
        {
          "kind": "lesson",
          "title": "Indexes, migrations and SQL from Python",
          "minutes": 9,
          "body": [
            {
              "p": "Your queries work. Now they must stay fast as tables grow, the schema must change without breaking production, and your Python code must query safely."
            },
            {
              "h": "Indexes"
            },
            {
              "p": "Without an index, finding user 7's notes means reading every row in the table: a **sequential scan**. An index is a sorted structure, usually a B-tree, that maps column values to rows, like the index at the back of a book. With an index on `notes(user_id)`, Postgres jumps straight to the matching rows."
            },
            {
              "code": "CREATE INDEX notes_user_created_idx ON notes (user_id, created_at DESC);\n\nEXPLAIN ANALYZE\nSELECT id, title FROM notes\nWHERE user_id = 7 ORDER BY created_at DESC LIMIT 20;",
              "lang": "sql"
            },
            {
              "p": "Worked example: the notes list page is slow with a million rows. `EXPLAIN ANALYZE` runs the query and shows the plan: before the index, a sequential scan plus a sort; after this two-column index, an index scan that reads matching rows already in the right order and stops after 20. The order of columns matters. This index helps queries that filter on `user_id`, but not queries that filter only on `created_at`."
            },
            {
              "p": "Indexes are not free. Each one takes disk space and slows every insert and update, because the index must be updated too. Add them for columns you filter, join or sort on often. Postgres indexes primary keys and unique columns automatically, but **not** foreign keys, so index those yourself."
            },
            {
              "h": "Migrations"
            },
            {
              "p": "Your schema changes as the product grows: a new column, a new table. A **migration** is a versioned script that makes one change, kept in git next to your code. A tool records which migrations a database has run, so every environment, your laptop, CI and production, reaches the same schema the same way. In Python projects the standard tool is **Alembic**, often used with SQLAlchemy or SQLModel."
            },
            {
              "ul": [
                "Never change a production schema by hand. If it is not in a migration, it did not happen.",
                "Make changes backward compatible when possible: add a nullable column, deploy code that writes it, backfill, then make it required.",
                "Review autogenerated migrations. Tools guess, and a renamed column can come out as drop plus add, which deletes data."
              ]
            },
            {
              "h": "Querying from Python safely"
            },
            {
              "code": "import psycopg\n\nwith psycopg.connect(settings.database_url) as conn:\n    rows = conn.execute(\n        \"SELECT id, title FROM notes WHERE user_id = %s AND title ILIKE %s\",\n        (user_id, f\"%{search}%\"),\n    ).fetchall()",
              "lang": "python"
            },
            {
              "p": "The values go in a separate tuple, and the driver sends them apart from the SQL text. Never build SQL with f-strings from user input. A search for `'; DROP TABLE notes; --` would become part of your query. That is **SQL injection**, and parameters prevent it completely. ORMs such as SQLAlchemy parameterise for you."
            },
            {
              "tip": "Run `EXPLAIN ANALYZE` before adding an index, not after guessing. Sometimes the slow part is a missing LIMIT or a join, and the index you planned would not be used."
            },
            {
              "key": "Index the columns you filter and join on (foreign keys included), change schemas only through migrations, and always pass values as query parameters."
            }
          ]
        },
        {
          "kind": "video",
          "title": "PostgreSQL Indexing : How, why, and when.",
          "youtubeId": "clrtT_4WBAw",
          "channel": "PyCon AU",
          "minutes": 31,
          "why": "Optional, for depth: a conference talk that reads real query plans and shows B-tree indexes, multi-column and partial indexes, and their costs. The first 15 minutes cover what you need; the rest goes into advanced tuning."
        }
      ],
      "quiz": [
        {
          "q": "Your dashboard should list every user with their number of notes, but users with no notes are missing. What is the likely cause?",
          "options": [
            "The inner JOIN drops users without any notes",
            "`COUNT` leaves out users unless you name the column",
            "The users table has no index on the column being joined",
            "`GROUP BY` removes the groups whose note ids are NULL"
          ],
          "answer": 0,
          "explain": "An inner join keeps only matching pairs. Use `LEFT JOIN notes` and `COUNT(n.id)` so users without notes appear with 0. An index changes speed, never results."
        },
        {
          "q": "A query `SELECT * FROM jobs WHERE finished_at = NULL` returns zero rows, but you know unfinished jobs exist. Why?",
          "options": [
            "`finished_at` needs an index before NULLs can be found",
            "`= NULL` is never true; it has to be `IS NULL`",
            "NULL is stored as text, so it has to be quoted as 'NULL'",
            "`SELECT *` skips the rows that contain any NULL values"
          ],
          "answer": 1,
          "explain": "Any `=` comparison with NULL yields unknown, and WHERE only keeps true rows. `WHERE finished_at IS NULL` is the correct test."
        },
        {
          "q": "You want customers whose total token usage this month exceeds 1 million. Where does each condition go?",
          "options": [
            "Month filter in `WHERE`, and total in `WHERE` too",
            "Month filter in `HAVING`, and total in `HAVING` too",
            "Month filter in `HAVING`, token total in `WHERE`",
            "Month filter in `WHERE`, token total in `HAVING`"
          ],
          "answer": 3,
          "explain": "WHERE filters rows before grouping, so the date condition goes there. HAVING filters groups after aggregation, so `SUM(tokens) > 1000000` goes there. An aggregate cannot appear in WHERE."
        },
        {
          "q": "Inserts into your `events` table have become slow. It has eight indexes, several of which no query uses. What is a reasonable step?",
          "options": [
            "Add an index on the timestamp to speed up each insert",
            "Move the events from Postgres into append-only JSON files",
            "Drop the unused indexes to make inserts cheaper",
            "Run `VACUUM` on the users table to free up some space"
          ],
          "answer": 2,
          "explain": "Indexes speed reads but cost time on every write. Unused ones are pure overhead. Adding another makes writes slower still."
        },
        {
          "q": "A teammate builds a query with `f\"SELECT * FROM notes WHERE title = '{title}'\"` from a request parameter. What do you say in review?",
          "options": [
            "It's open to SQL injection, so pass `title` as a query parameter",
            "It's fine, as long as the endpoint requires users to log in",
            "It breaks on quotes, so wrap the title in double quotes",
            "It could return too many rows, so add a `LIMIT 1` clause"
          ],
          "answer": 0,
          "explain": "Putting user input into SQL text lets the input change the query. Query parameters send values separately so they can never be run as SQL. Login, different quotes and LIMIT do not fix that."
        },
        {
          "q": "You need to add a required `owner_id` column to a large table in production without downtime. Which plan is safest?",
          "options": [
            "Add it by hand in the production console at night",
            "Add it as `NOT NULL` with no default, all in one migration",
            "Add it nullable, backfill old rows, then set `NOT NULL`",
            "Recreate the table with the new column and copy rows over"
          ],
          "answer": 2,
          "explain": "Add the column as nullable, deploy code that fills it, backfill old rows, then add NOT NULL in a later migration: old and new code keep working throughout. Adding a NOT NULL column with no default fails on existing rows, manual changes are not tracked, and recreating a large table means downtime."
        }
      ]
    },
    {
      "id": "c5",
      "title": "Command line, git, tests and CI",
      "summary": "The professional workflow around your code: the shell, git branches and pull requests, pytest, Ruff, and a CI pipeline that checks every change.",
      "topics": [
        6,
        7
      ],
      "outcomes": [
        "Move around a project, run tools and chain commands in the shell",
        "Work on branches, open and review pull requests, and rebase safely",
        "Write pytest tests with fixtures and parametrize, including API tests",
        "Set up Ruff and a GitHub Actions workflow that blocks broken changes"
      ],
      "steps": [
        {
          "kind": "lesson",
          "title": "The command line you actually need",
          "minutes": 7,
          "body": [
            {
              "p": "uv, git, Docker, pytest and every deployment tool are command-line programs. You do not need to be a shell expert, but you need to be comfortable."
            },
            {
              "h": "Where you are and what is here"
            },
            {
              "p": "The shell always has a **current directory**. `pwd` prints it, `ls -la` lists its files including hidden ones such as `.env` and `.gitignore`, and `cd` moves. A path starting with `/` is absolute; anything else is relative to where you are. `~` means your home directory and `..` means the parent folder."
            },
            {
              "code": "cd ~/code/notes-api\nls -la\nuv run pytest -q                        # run a tool inside the project's environment\ngrep -rn \"TODO\" src/ | wc -l            # count TODOs: pipe one tool's output into another\nuv run pytest > test.log 2>&1           # save output and errors to a file\necho $?                                 # exit code of the last command: 0 means success",
              "lang": "bash"
            },
            {
              "h": "Pipes, redirection and exit codes"
            },
            {
              "p": "Small programs combine. The pipe symbol sends one command's output into the next command's input, so `grep` finds lines and `wc -l` counts them. The greater-than sign writes output to a file instead of the screen. Every command also ends with an **exit code**: zero for success, anything else for failure. CI systems and scripts decide whether a step passed purely from that number. That is why a test runner exits non-zero when a test fails."
            },
            {
              "h": "Environment variables and PATH"
            },
            {
              "p": "Programs read configuration from environment variables. `export OPENAI_API_KEY=...` sets one for this shell session, and `echo $HOME` prints one. `PATH` is a list of folders the shell searches when you type a command name. When a command is 'not found', or the wrong Python runs, `which python` shows which file is actually being used."
            },
            {
              "h": "Python projects with uv"
            },
            {
              "p": "uv is the standard fast tool for Python projects. `uv init` creates a project, `uv add httpx` adds a dependency to `pyproject.toml` and records exact versions in `uv.lock`, and `uv run` runs a command in the project's virtual environment. You rarely need to activate environments by hand."
            },
            {
              "p": "Two habits save hours. Press the up arrow to recall earlier commands, and use tab to complete file names, which also catches typos in paths. When a command fails, read the last lines of its output first: the actual error is usually there, below a long traceback."
            },
            {
              "tip": "Secrets typed directly into commands end up in your shell history file. Put them in a git-ignored `.env` file or use your password manager's CLI instead."
            },
            {
              "key": "Know where you are, chain small tools with pipes, trust exit codes, and run project tools through `uv run`."
            }
          ]
        },
        {
          "kind": "read",
          "title": "Missing Semester 2026: Course Overview + the Shell",
          "url": "https://missing.csail.mit.edu/2026/course-shell/",
          "source": "MIT",
          "minutes": 75,
          "res": 18,
          "why": "Watch the 75-minute lecture on the page or read the notes. Focus on navigation, paths, pipes, redirection and environment variables, and do the exercises at the bottom. That is enough terminal to run uv, git and Docker."
        },
        {
          "kind": "lesson",
          "title": "Git: branches, pull requests and rebasing",
          "minutes": 9,
          "body": [
            {
              "p": "Git records snapshots of your project. Each **commit** is a full snapshot plus a message and a pointer to its parent commit. A **branch** is just a movable label pointing at a commit. Once you see branches as labels, most of git stops being scary."
            },
            {
              "h": "The everyday loop"
            },
            {
              "code": "git switch -c feat/note-search          # new branch from where you are\n# ...edit files...\ngit status                               # what changed?\ngit diff                                 # exactly how?\ngit add src/notes.py tests/test_search.py\ngit commit -m \"Add title search to GET /notes\"\ngit push -u origin feat/note-search      # then open a pull request on GitHub",
              "lang": "bash"
            },
            {
              "p": "Work on a branch, never directly on `main`. Commit small, focused changes with messages that say why. Push the branch and open a **pull request**: a request to merge your branch into `main`, with a diff that teammates review and CI checks."
            },
            {
              "h": "Merge or rebase?"
            },
            {
              "p": "While you work, `main` moves on. You can bring those changes in two ways. A **merge** adds a commit that joins the two histories. A **rebase** replays your commits on top of the latest `main`, as if you had started there, which gives a straight, readable history. The rule: rebase your own branch freely, but never rebase commits that others have already pulled, because rebasing rewrites commits into new ones. After rebasing a pushed branch, push with `git push --force-with-lease`, which refuses if someone else pushed in the meantime."
            },
            {
              "code": "git fetch origin\ngit rebase origin/main                   # replay my commits on the latest main\n# fix any conflicts, git add the files, then: git rebase --continue\ngit push --force-with-lease",
              "lang": "bash"
            },
            {
              "h": "Reviewing a pull request"
            },
            {
              "p": "Reviewing well is a skill interviewers test. Read the description first: what problem does this solve? Then read the diff with these questions in order."
            },
            {
              "ol": [
                "Is it correct? Look for missed edge cases, wrong status codes, errors that are swallowed, and race conditions.",
                "Is it safe? Look for secrets in code, SQL built from user input, and missing auth checks.",
                "Is it tested? New behaviour needs a test, and a bug fix needs a test that failed before the fix.",
                "Is it clear? Names, function size and duplication. Style nits come last, and a linter should catch most of them."
              ]
            },
            {
              "p": "Write comments that explain the problem and suggest a fix, and mark which ones block merging. 'This retries on 400, which will never succeed; retry only on 429 and 5xx' is useful. 'This looks wrong' is not."
            },
            {
              "tip": "Keep pull requests small, ideally a few hundred lines at most. Reviewers catch real bugs in small diffs and only skim big ones."
            },
            {
              "key": "Branches are labels on commits; work on branches, merge through reviewed pull requests, and rebase only commits nobody else has."
            }
          ]
        },
        {
          "kind": "read",
          "title": "Missing Semester 2026: Version Control and Git",
          "url": "https://missing.csail.mit.edu/2026/version-control/",
          "source": "MIT",
          "minutes": 90,
          "res": 19,
          "why": "A 70-minute lecture plus notes that explain git from its data model up: snapshots, commits, branches as references, remotes and rebase. The data-model part is what makes everything else make sense; do not skip it."
        },
        {
          "kind": "video",
          "title": "13 Advanced (but useful) Git Techniques and Shortcuts",
          "youtubeId": "ecK3EnyGD8o",
          "channel": "Fireship",
          "minutes": 8,
          "why": "Fast tour of practical commands: amending commits, stash, squashing with interactive rebase, bisect and more. Watch it after the lecture; note two or three you will use this week."
        },
        {
          "kind": "read",
          "title": "Pro Git, chapters 1–3",
          "url": "https://git-scm.com/book/en/v2",
          "source": "Scott Chacon",
          "minutes": 300,
          "res": 2,
          "why": "The free reference book. Read chapter 2 (Git Basics) and chapter 3 (Git Branching) carefully, especially 3.6 on rebasing and its perils. Skim chapter 1. Come back to later chapters when you need them."
        },
        {
          "kind": "read",
          "title": "The Missing Semester of Your CS Education",
          "url": "https://missing.csail.mit.edu/",
          "source": "MIT",
          "minutes": 600,
          "res": 3,
          "why": "The course home page, with all lectures. You already covered the shell, version control, shipping and code quality lectures through the sprint links. Optional, for depth: the debugging and profiling lecture and the editor lecture are the most useful of the rest."
        },
        {
          "kind": "lesson",
          "title": "Testing with pytest",
          "minutes": 9,
          "body": [
            {
              "p": "A test is a small program that runs your code and checks the result. Tests let you change code without fear, and in AI systems, where you swap prompts, models and libraries often, that freedom is everything. pytest is the standard tool: test files are named `test_*.py`, test functions start with `test_`, and you check results with a plain `assert`."
            },
            {
              "h": "Arrange, act, assert"
            },
            {
              "code": "import pytest\nfrom app.text import truncate\n\ndef test_short_text_is_unchanged():\n    assert truncate(\"hello\", max_chars=10) == \"hello\"\n\n@pytest.mark.parametrize(\"text, limit, expected\", [\n    (\"abcdef\", 4, \"abc…\"),\n    (\"\", 4, \"\"),\n    (\"abcd\", 4, \"abcd\"),          # exactly at the limit\n])\ndef test_truncate_cases(text, limit, expected):\n    assert truncate(text, max_chars=limit) == expected\n\ndef test_rejects_negative_limit():\n    with pytest.raises(ValueError):\n        truncate(\"abc\", max_chars=-1)",
              "lang": "python"
            },
            {
              "p": "Each test sets something up, calls one thing and checks one behaviour. `parametrize` runs the same test over many cases, so adding an edge case costs one line. `pytest.raises` checks that bad input fails the way you intended. Good tests focus on edges: empty input, the exact boundary, very large values, wrong types and unicode."
            },
            {
              "h": "Fixtures"
            },
            {
              "p": "A **fixture** is a function that prepares something a test needs, and pytest passes it in when a test names it as an argument. With `yield`, the code after it runs as cleanup. Built-in fixtures cover common needs: `tmp_path` gives a fresh temporary folder, and `monkeypatch` changes environment variables or attributes just for one test."
            },
            {
              "code": "import pytest\nfrom fastapi.testclient import TestClient\nfrom app.main import app, get_llm\n\nclass FakeLLM:\n    async def reply(self, text: str) -> str:\n        return \"stub answer\"\n\n@pytest.fixture\ndef client():\n    app.dependency_overrides[get_llm] = lambda: FakeLLM()\n    with TestClient(app) as c:\n        yield c\n    app.dependency_overrides.clear()\n\ndef test_create_note_returns_201(client):\n    r = client.post(\"/notes\", json={\"title\": \"Ideas\"})\n    assert r.status_code == 201\n    assert r.json()[\"title\"] == \"Ideas\"\n\ndef test_empty_title_is_rejected(client):\n    assert client.post(\"/notes\", json={\"title\": \"\"}).status_code == 422",
              "lang": "python"
            },
            {
              "p": "Worked example: these tests call the Notes API in-process through FastAPI's `TestClient`, with the real LLM replaced by a fake. They check status codes and bodies, which is what your users depend on. They never call a paid API, so they are fast, free and always give the same result."
            },
            {
              "h": "What to test and how much"
            },
            {
              "p": "Test behaviour, not implementation details, so refactoring does not break tests. Use many fast unit tests for logic and fewer tests that go through the API and a real database. Measure coverage with `pytest --cov`, from the pytest-cov plugin. Coverage shows which lines never ran, which is useful, but high coverage does not prove the assertions are good."
            },
            {
              "tip": "Never let unit tests call a real LLM. Outputs vary from run to run, calls cost money and CI becomes flaky. Fake the client with a dependency override. Evaluating real model quality is a different activity, which you will learn in the evals course."
            },
            {
              "key": "Write small tests that check behaviour at the edges, use fixtures for setup and cleanup, and fake slow or paid services."
            }
          ]
        },
        {
          "kind": "read",
          "title": "pytest: Get Started, then How to use fixtures",
          "url": "https://docs.pytest.org/en/stable/how-to/fixtures.html",
          "source": "pytest docs",
          "minutes": 60,
          "res": 22,
          "why": "Read the short Get Started page first, then this fixtures guide. Focus on requesting fixtures, fixtures that request other fixtures, yield fixtures for teardown, and fixture scope. Skip the sections on factories and advanced parametrization of fixtures for now. This is all you need to test the Notes API."
        },
        {
          "kind": "read",
          "title": "pytest: get started",
          "url": "https://docs.pytest.org/en/stable/getting-started.html",
          "source": "pytest docs",
          "minutes": 180,
          "res": 8,
          "why": "The install and first-test page, plus a jumping-off point for the How-to guides. After Get Started, read the guides on assertions (`pytest.raises`) and on parametrizing tests. Skip plugin writing and the reference section."
        },
        {
          "kind": "video",
          "title": "pytest: everything you need to know about fixtures (intermediate) anthony explains #487",
          "youtubeId": "ScEQRKwUePI",
          "channel": "anthonywritescode",
          "minutes": 20,
          "why": "A pytest core maintainer walks through fixtures live: setup and teardown, fixtures using fixtures, scope, parametrization and sharing via conftest.py. Watch the first half for the essentials; scoping and sharing are worth the rest."
        },
        {
          "kind": "practice",
          "ex": 1,
          "title": "Test a function that parses messy dates",
          "brief": "Write a date parser for real-world input and a pytest suite that pins down its behaviour, edge cases first.",
          "steps": [
            "Write `parse_date(text: str) -> datetime.date` that accepts formats such as `2026-03-01`, `01/03/2026`, `March 1, 2026` and `1 Mar 2026`, ignores surrounding whitespace, and raises `ValueError` for anything else. Decide and document whether `01/03/2026` means day-first or month-first.",
            "Write one parametrized test covering every supported format, including leading and trailing spaces.",
            "Add edge cases: an empty string, `2026-02-30`, `2024-02-29` (a leap day), a year with two digits and `None` passed by mistake. Use `pytest.raises` for the ones that must fail.",
            "Run `uv run pytest -q` and fix the parser until everything passes. Then run `uv run pytest --cov` and add tests for any lines that never ran.",
            "Commit the parser and tests on a branch."
          ],
          "check": [
            {
              "q": "How did your tests handle the string `2026-02-30`?",
              "options": [
                "They expected the parser to return `2026-03-02`",
                "They expected the parser to raise a `ValueError`",
                "They expected the parser to return `None` and log it",
                "They expected the parser to return `2026-02-28`"
              ],
              "answer": 1,
              "explain": "February 30 is not a real date. Python's `date` refuses impossible dates, and a parser should surface that as `ValueError` rather than guess. Silently rolling over into March is a classic data bug."
            },
            {
              "q": "Why does `01/03/2026` force a design decision?",
              "options": [
                "Python's `date` type can't store values parsed from slashes",
                "pytest can't parametrize test strings that contain slashes",
                "It's 1 March in some regions, 3 January in others",
                "Leading zeros in days and months need a special regex"
              ],
              "answer": 2,
              "explain": "The same string means different dates in different regions. You must choose a convention, document it and test it, or require an unambiguous format."
            }
          ]
        },
        {
          "kind": "lesson",
          "title": "Ruff and CI: let the machine say no",
          "minutes": 8,
          "body": [
            {
              "p": "Humans are bad at spotting unused imports, inconsistent formatting and a forgotten failing test. Machines are perfect at it. Two tools and one pipeline take this work off reviewers so they can focus on design and correctness."
            },
            {
              "h": "Ruff"
            },
            {
              "p": "Ruff is a very fast Python linter and formatter. `ruff check` finds likely bugs and bad patterns: unused variables, undefined names, mutable default arguments and more, depending on the rules you enable. `ruff format` rewrites code into one consistent style, so nobody argues about formatting again. You configure both in `pyproject.toml`."
            },
            {
              "code": "[tool.ruff]\nline-length = 100\n\n[tool.ruff.lint]\nselect = [\"E\", \"F\", \"I\", \"B\", \"UP\"]   # pycodestyle, pyflakes, import sorting, bugbear, pyupgrade",
              "lang": "text"
            },
            {
              "p": "A type checker such as mypy or Pyright adds another layer: it reads your type hints and reports calls that pass the wrong type. Many teams run it next to Ruff."
            },
            {
              "h": "Continuous integration"
            },
            {
              "p": "**CI** runs your checks automatically on every push and pull request, on a clean machine. If the lint or the tests fail, the pull request shows a red cross. With branch protection on `main`, a red check blocks the merge. 'Works on my machine' stops being an argument."
            },
            {
              "code": "# .github/workflows/ci.yml\nname: CI\non:\n  pull_request:\n  push:\n    branches: [main]\n\njobs:\n  check:\n    runs-on: ubuntu-latest\n    steps:\n      - uses: actions/checkout@v7\n      - uses: astral-sh/setup-uv@v10\n      - run: uv sync --locked\n      - run: uv run ruff check .\n      - run: uv run ruff format --check .\n      - run: uv run pytest --cov=app --cov-fail-under=80",
              "lang": "yaml"
            },
            {
              "p": "Read the workflow. It runs on every pull request and on pushes to `main`. It checks out the code, installs uv, installs the exact locked dependencies, then runs the linter, checks formatting without changing files, and runs the tests with a coverage floor. Each `run` step fails the job if its command exits non-zero. That is the exit code from the shell lesson doing real work."
            },
            {
              "h": "Trade-offs"
            },
            {
              "ul": [
                "Start with a modest rule set and grow it. Turning on every rule at once buries real issues under noise.",
                "Keep CI fast, ideally a few minutes. Slow pipelines get ignored or bypassed.",
                "Run the same commands locally before pushing; a pre-commit hook can do it for you."
              ]
            },
            {
              "p": "Worked example: a pull request adds a function with an unused import and a test that fails only on a clean machine because a package was never declared. Ruff flags the import, the clean CI install exposes the missing dependency, and the author fixes both before a human reviewer spends a minute on it."
            },
            {
              "tip": "Action versions change over time. Check each action's README for its current major version, and never put secrets in the workflow file: use the repository's encrypted secrets settings."
            },
            {
              "key": "Let Ruff and CI enforce style, lint and tests on every pull request, so human review can focus on correctness and design."
            }
          ]
        },
        {
          "kind": "read",
          "title": "Missing Semester 2026: Code Quality",
          "url": "https://missing.csail.mit.edu/2026/code-quality/",
          "source": "MIT",
          "minutes": 75,
          "res": 21,
          "why": "A 75-minute lecture covering Ruff, testing strategy, pre-commit hooks and GitHub Actions CI in one place. Watch it all; it ties together the last two lessons and the exercise below."
        },
        {
          "kind": "practice",
          "ex": 3,
          "title": "Add a GitHub Actions workflow that runs Ruff and pytest on every pull request",
          "brief": "Make CI the gatekeeper of your repository, and prove it by watching it block a bad change.",
          "steps": [
            "Push a small project with tests, such as your date parser or the Notes API, to a GitHub repository.",
            "Add Ruff as a dev dependency with `uv add --dev ruff pytest pytest-cov` and configure it in `pyproject.toml`. Run `uv run ruff check .` and `uv run ruff format .` locally and fix what it reports.",
            "Create `.github/workflows/ci.yml` that runs on `pull_request`, installs dependencies with uv from the lock file, and runs `ruff check`, `ruff format --check` and `pytest`.",
            "Open a pull request with a deliberately failing test. Confirm the check turns red and read the log to find the failure.",
            "Fix the test, push again and watch the check go green. Then enable branch protection on `main` requiring the CI check to pass before merging."
          ],
          "check": [
            {
              "q": "Your workflow passes locally but CI fails with an import error for a package you installed with `pip install` on your machine. What is the fix?",
              "options": [
                "Declare it with `uv add` so that it's in the lock file",
                "Clear the CI cache and run the failed workflow again",
                "Run an unpinned `pip install` of it in the CI workflow",
                "Skip the failing test whenever it runs inside CI"
              ],
              "answer": 0,
              "explain": "CI builds a clean environment from your declared, locked dependencies (`pyproject.toml` and the lock file). A package installed only on your laptop does not exist there. Declaring it fixes CI and every teammate's setup; an unpinned install in CI can drift from what you run locally."
            },
            {
              "q": "Why does the workflow run `ruff format --check` instead of `ruff format`?",
              "options": [
                "`ruff format` needs an editor, which CI doesn't have",
                "`--check` is faster, since it skips unchanged files",
                "`--check` also runs the linter and the test suite",
                "CI should fail on unformatted code, not quietly rewrite it"
              ],
              "answer": 3,
              "explain": "`--check` exits non-zero if any file would change, which fails the job and tells the author to format locally. Rewriting files on the CI machine would pass while the repository stays unformatted."
            }
          ]
        }
      ],
      "quiz": [
        {
          "q": "You rebased your feature branch, which a teammate has also pulled and built on, and force-pushed it. What problem have you created?",
          "options": [
            "None, since a force-push merges the two histories for you",
            "Their work sits on old commits, so the histories diverge",
            "The branch is removed from GitHub until you push it again",
            "Their next pull deletes any commits they haven't pushed"
          ],
          "answer": 1,
          "explain": "Rebasing creates new commits. Anyone who built on the old ones now has a diverged history to untangle. Rebase only branches nobody else is using, and use `--force-with-lease` for your own."
        },
        {
          "q": "In review, you see a PR that adds a retry loop with no new tests and also renames 40 variables. What is the most useful review comment?",
          "options": [
            "“Looks good to me; we can add the retry tests in a later PR”",
            "“Please add a comment above each variable that was renamed”",
            "“Please test the retry logic and move the renames to a new PR”",
            "“I'd have picked different names for several of these variables”"
          ],
          "answer": 2,
          "explain": "Correctness and tests come first, including a test for a non-retryable error, and splitting unrelated changes makes both reviewable. Tests put off to a later PR leave the new logic unproven, and opinions on names are the lowest priority."
        },
        {
          "q": "Your tests call the real LLM API. They are slow, cost money and sometimes fail with different wording. What do you change?",
          "options": [
            "Replace the LLM client with a fake and test your own code's behaviour",
            "Add a delay between the tests so that the API can recover",
            "Run the suite once a month, so that its cost stays acceptable",
            "Assert that each reply contains at least one known word"
          ],
          "answer": 0,
          "explain": "Unit tests should be fast and deterministic, so fake external services through a dependency override or fixture. Checking model quality is a separate evaluation activity. Weaker assertions or fewer runs hide problems."
        },
        {
          "q": "A CI step runs `pytest`, a test fails, but the workflow shows green. What is the most likely cause?",
          "options": [
            "GitHub treats pytest failures as warnings by default",
            "The test file isn't named `test_*.py`",
            "The workflow caches the last passing test result",
            "The step swallows pytest's non-zero exit code"
          ],
          "answer": 3,
          "explain": "CI judges a step only by its exit code. If something turns pytest's non-zero exit into zero, for example `pytest || true` or piping into another command, the step passes. A wrongly named file would mean the test never ran at all, not that it failed and showed green."
        },
        {
          "q": "You need to test 12 input formats for the same function. What is the cleanest approach?",
          "options": [
            "Twelve copies of the test, one for each format",
            "One test that loops over the twelve formats",
            "`@pytest.mark.parametrize` with twelve cases",
            "A fixture that picks a random format per run"
          ],
          "answer": 2,
          "explain": "Parametrize gives each case its own test result, so you see every failure at once. A loop stops at the first failure and hides the rest. Random choice makes tests non-deterministic."
        },
        {
          "q": "The project reports 95% test coverage, yet a bug reached production in a covered function. How is that possible?",
          "options": [
            "Coverage tools often miscount lines in larger projects",
            "Coverage shows that lines ran, not that they're right",
            "The other 5% of the tests must have been skipped that day",
            "Coverage measures the test files rather than the application code"
          ],
          "answer": 1,
          "explain": "A test can run a line without asserting anything meaningful about it. Coverage finds untested code; it does not prove tested code is correct."
        },
        {
          "q": "`python` in your terminal runs a different version from the one your project uses, and imports fail. What do you do?",
          "options": [
            "Use `uv run`, and check `which python` to find the cause",
            "Reinstall Python, so that one version is left on the machine",
            "Copy the packages into the system Python's folder",
            "Delete the lock file so uv can pick the right version"
          ],
          "answer": 0,
          "explain": "The shell picks the first `python` on your PATH. `uv run` uses the project's virtual environment directly, and `which` shows where the wrong one comes from."
        }
      ]
    },
    {
      "id": "c6",
      "title": "Docker, compose and shipping",
      "summary": "Package your API in a container, run it with Postgres through docker compose, deploy it, and get a first look at TypeScript and Next.js.",
      "topics": [
        8,
        9
      ],
      "outcomes": [
        "Write a Dockerfile for a uv-based FastAPI app that builds fast and holds no secrets",
        "Run an app and Postgres together with docker compose, with persistent data and health checks",
        "Deploy a containerised service with configuration from the environment",
        "Read basic TypeScript and know where Next.js fits in AI products"
      ],
      "steps": [
        {
          "kind": "lesson",
          "title": "Containers and Dockerfiles",
          "minutes": 9,
          "body": [
            {
              "p": "Your API runs on your laptop with your Python version, your system libraries and your environment variables. The server has none of that. A container packages your app with everything it needs, so it runs the same everywhere."
            },
            {
              "h": "Images and containers"
            },
            {
              "p": "An **image** is a read-only template: a minimal operating system, Python, your dependencies and your code. A **container** is a running instance of an image, isolated from other processes but sharing the host's kernel, which makes it far lighter than a virtual machine. You describe how to build an image in a **Dockerfile**."
            },
            {
              "code": "FROM python:3.14-slim\nCOPY --from=ghcr.io/astral-sh/uv:latest /uv /uvx /bin/\n\nWORKDIR /app\n\n# 1. dependencies first: this layer is cached until the lock file changes\nCOPY pyproject.toml uv.lock ./\nRUN uv sync --locked --no-dev --no-install-project\n\n# 2. then the code, which changes often\nCOPY . .\nRUN uv sync --locked --no-dev\n\nENV PATH=\"/app/.venv/bin:$PATH\"\nEXPOSE 8000\nCMD [\"fastapi\", \"run\", \"app/main.py\", \"--port\", \"8000\"]",
              "lang": "text"
            },
            {
              "h": "Layers and caching"
            },
            {
              "p": "Each instruction creates a **layer**, and Docker caches layers. When you rebuild, Docker reuses every layer up to the first one whose inputs changed. That is why the file copies the lock file and installs dependencies **before** copying the code. Edit one Python file and the rebuild takes seconds, because the slow dependency layer is reused. Copy everything first and every code change reinstalls every package."
            },
            {
              "p": "Worked example: walk through the file. It starts from a slim official Python image and copies the uv binary in from uv's own image. It installs the exact locked dependencies without dev tools such as pytest, then copies the code, puts the virtual environment on the PATH and starts the server on port 8000. Build it with `docker build -t notes-api .` and run it with `docker run -p 8000:8000 --env-file .env notes-api`."
            },
            {
              "h": "Keep secrets and junk out"
            },
            {
              "ul": [
                "Add a `.dockerignore` listing `.env`, `.git`, `.venv` and caches. Otherwise `COPY . .` puts your secrets inside the image, where anyone who pulls it can read them.",
                "Pass configuration at run time with environment variables, never with `ENV API_KEY=...` in the Dockerfile.",
                "Use slim base images and pin versions, including the uv image, so builds are repeatable.",
                "For production, run as a non-root user. If someone breaks into the app, they get fewer powers."
              ]
            },
            {
              "tip": "Inside a container, `localhost` means the container itself, not your laptop. An app in a container that connects to `localhost:5432` will not find the Postgres running on your machine. Compose solves this with service names, as the next lesson shows."
            },
            {
              "key": "Build images with dependencies before code for fast cached rebuilds, keep secrets out with .dockerignore, and inject configuration at run time."
            }
          ]
        },
        {
          "kind": "video",
          "title": "100+ Docker Concepts you Need to Know",
          "youtubeId": "rIrNIzy6U_g",
          "channel": "Fireship",
          "minutes": 9,
          "why": "A dense, fast map of Docker vocabulary: images, layers, registries, volumes, networks and compose. Watch once for the big picture; pause on layers and compose."
        },
        {
          "kind": "lesson",
          "title": "docker compose: your app and Postgres together",
          "minutes": 8,
          "body": [
            {
              "p": "A real backend is several processes: your API, Postgres, maybe Redis or a worker. **docker compose** describes them all in one YAML file and starts them with one command, `docker compose up`. That is the one-command local start your project needs."
            },
            {
              "code": "services:\n  db:\n    image: postgres:18\n    environment:\n      POSTGRES_USER: notes\n      POSTGRES_PASSWORD: notes        # local development only\n      POSTGRES_DB: notes\n    volumes:\n      - pgdata:/var/lib/postgresql    # where Postgres 18+ images expect the volume\n    healthcheck:\n      test: [\"CMD-SHELL\", \"pg_isready -U notes -d notes\"]\n      interval: 5s\n      retries: 10\n\n  api:\n    build: .\n    ports:\n      - \"8000:8000\"\n    env_file: .env\n    environment:\n      DATABASE_URL: postgresql://notes:notes@db:5432/notes\n    depends_on:\n      db:\n        condition: service_healthy\n\nvolumes:\n  pgdata:",
              "lang": "yaml"
            },
            {
              "h": "What each part does"
            },
            {
              "ul": [
                "**Service names are hostnames.** Compose puts both containers on a private network, so the API reaches Postgres at `db:5432`, not `localhost:5432`.",
                "**Ports** map host to container. `8000:8000` lets your browser reach the API. The database has no port mapping here, so only the API can reach it; add `5432:5432` if you want to connect from a desktop tool.",
                "**Volumes** keep data. Containers are disposable; the named volume `pgdata` survives `docker compose down`. Running `docker compose down -v` deletes it, and your data with it.",
                "**Health checks** with `depends_on` make the API wait until Postgres actually accepts connections, not just until its container has started.",
                "**env_file** loads your git-ignored `.env` into the API container, so secrets never appear in the compose file."
              ]
            },
            {
              "p": "Worked example: the API crashes on startup with 'connection refused', then works when you restart it. The database container had started but Postgres was still initialising. The health check plus `condition: service_healthy` fixes that race. Your app should still retry its first connection for a few seconds, because in production there is no compose to wait for you."
            },
            {
              "h": "Useful commands"
            },
            {
              "p": "`docker compose up --build` rebuilds and starts everything. `docker compose logs -f api` follows one service's logs. `docker compose exec db psql -U notes` opens a SQL shell inside the database container. `docker compose down` stops and removes the containers but keeps named volumes."
            },
            {
              "p": "Keep the compose file in the repository next to the Dockerfile. A new teammate, or an interviewer looking at your project, should be able to clone it, copy `.env.example` to `.env` and run one command to get a working API with a database."
            },
            {
              "tip": "Compose is for local development and simple single-machine setups. In production you usually use a managed Postgres from your hosting provider and run only your app's container, configured with the provider's DATABASE_URL."
            },
            {
              "key": "Compose runs your whole stack with one command: services find each other by name, named volumes keep data, and health checks order startup."
            }
          ]
        },
        {
          "kind": "read",
          "title": "Missing Semester 2026: Packaging and Shipping Code",
          "url": "https://missing.csail.mit.edu/2026/shipping-code/",
          "source": "MIT",
          "minutes": 90,
          "res": 20,
          "why": "A 64-minute lecture that ties this chapter together: uv and lock files, Docker images, compose, and environment configuration and secrets. Watch it all, then do the exercises at the bottom of the notes."
        },
        {
          "kind": "read",
          "title": "Docker: get started",
          "url": "https://docs.docker.com/learn/paths/get-started-with-docker-containers/",
          "source": "Docker docs",
          "minutes": 300,
          "res": 9,
          "why": "Docker's official learning path. Do the parts on what a container and an image are, building and running images, image layers and multi-container apps with compose. Install Docker Desktop or another Docker engine first. Skip the Kubernetes and Swarm material."
        },
        {
          "kind": "practice",
          "ex": 2,
          "title": "Run a small app with Postgres using docker compose",
          "brief": "Get the one-command local stack working: your API in one container, Postgres in another, data that survives restarts.",
          "steps": [
            "Write a Dockerfile for a small FastAPI app with one endpoint that inserts a row into Postgres and one that lists rows. Add a `.dockerignore` that excludes `.env`, `.git` and `.venv`.",
            "Write `compose.yaml` with an `api` service built from your Dockerfile and a `db` service using the official Postgres image, a named volume and a `pg_isready` health check. Pass `DATABASE_URL` pointing at host `db`.",
            "Run `docker compose up --build`, create a few rows through the API docs page at `localhost:8000/docs`, and list them.",
            "Run `docker compose down`, then `up` again, and confirm the rows are still there. Then run `docker compose down -v`, start again, and confirm they are gone.",
            "Open a SQL shell with `docker compose exec db psql -U <user>` and run a SELECT on your table."
          ],
          "check": [
            {
              "q": "Your API container first tried to connect to `localhost:5432` and got 'connection refused'. Why, and what fixed it?",
              "options": [
                "Postgres wasn't installed in the API image; I added it there",
                "localhost meant the API container; I used `db` as the host",
                "A firewall blocked port 5432; I opened it on the host",
                "The password was wrong; I reset it in the compose file"
              ],
              "answer": 1,
              "explain": "Each container has its own network namespace, so localhost points at itself. On the compose network, services reach each other by service name, here `db`."
            },
            {
              "q": "After `docker compose down` and `up`, your rows were still there, but after `down -v` they were gone. What does that show?",
              "options": [
                "`-v` rebuilds the image, which resets the database",
                "Postgres clears its data when it isn't shut down cleanly",
                "The rows live in a named volume, which `-v` deletes",
                "Compose keeps rows in memory, and `-v` clears the cache"
              ],
              "answer": 2,
              "explain": "Containers are disposable; the named volume holds the database files, and a plain `down` keeps it. `-v` removes volumes too, which is useful for a clean reset and dangerous by accident."
            },
            {
              "q": "Which Dockerfile ordering made your rebuilds fast after a code-only change?",
              "options": [
                "Lock file, then dependency install, then application code",
                "Lock file, then application code, then dependency install",
                "Application code, then lock file, then dependency install",
                "Application code and lock file together, then the install"
              ],
              "answer": 0,
              "explain": "Docker reuses cached layers until the first changed input. With dependencies installed before the code is copied, a code change only rebuilds the last layers."
            }
          ]
        },
        {
          "kind": "lesson",
          "title": "From laptop to a public URL",
          "minutes": 7,
          "body": [
            {
              "p": "Your container runs locally. Deploying means running the same image on a server, with a managed database, real configuration and a public HTTPS address. Platforms such as Render, Fly.io and Railway make this a short checklist rather than a systems project."
            },
            {
              "h": "The checklist"
            },
            {
              "ol": [
                "Create a managed Postgres database on the platform. It gives you a connection URL.",
                "Create a web service from your repository or image. The platform builds your Dockerfile.",
                "Set environment variables in the platform's settings: `DATABASE_URL`, your API keys and anything else in your `Settings` class.",
                "Run migrations as part of each release, before the new code takes traffic, so the schema always matches the code.",
                "Add a `/health` endpoint and point the platform's health check at it, so a broken release is not sent traffic.",
                "Turn on automatic deploys from `main`, so a merged, green pull request ships itself."
              ]
            },
            {
              "h": "Configuration lives in the environment"
            },
            {
              "p": "The same image runs in development, staging and production. Only the environment variables differ. This idea comes from the twelve-factor app guidelines and it is why `Settings` reads from the environment. If you find yourself building a different image per environment, something is in the image that should be in configuration."
            },
            {
              "h": "Platform details to respect"
            },
            {
              "ul": [
                "Many platforms tell your app which port to listen on through a `PORT` variable. Read it instead of hard-coding 8000 if your platform requires that.",
                "Logs go to standard output. Print structured log lines and use the platform's log viewer; do not write log files inside the container.",
                "Free tiers often sleep idle services, so the first request after a pause is slow. That is fine for a portfolio project; know about it before a demo."
              ]
            },
            {
              "p": "After the first deploy, test the live URL the way a user would: create a note, list notes, and restart the service to confirm the data survives. Then break something on purpose, such as a wrong environment variable, and check that the health check and logs tell you what went wrong."
            },
            {
              "tip": "Write the setup steps in your README while you deploy, not afterwards. 'Clone, copy .env.example to .env, run docker compose up' plus the deployed URL is exactly what a reviewer or interviewer wants to see."
            },
            {
              "key": "Deploy one image everywhere, inject configuration through environment variables, run migrations on release, and gate traffic on a health check."
            }
          ]
        },
        {
          "kind": "lesson",
          "title": "Optional: TypeScript and Next.js",
          "minutes": 7,
          "body": [
            {
              "p": "Many AI product teams build their user interface, and sometimes their whole backend, in TypeScript. You do not need it to be an applied AI engineer, but if you target product-focused startups, reading and writing basic TypeScript widens your options a lot."
            },
            {
              "h": "TypeScript in one idea"
            },
            {
              "p": "TypeScript is JavaScript with type annotations. The idea is the same as Python's type hints: you describe the shape of data, and tools check it before the code runs. The difference is culture. In TypeScript projects the type checker runs on every build, so type errors usually block you, while in Python they are often optional. Like Python hints, the types vanish at runtime, so data from outside still needs runtime validation. The popular library for that is Zod, which plays the role Pydantic plays in Python."
            },
            {
              "code": "type Note = {\n  id: number;\n  title: string;\n  tags: string[];\n  archivedAt?: string;          // optional, like str | None\n};\n\nasync function getNote(id: number): Promise<Note> {\n  const res = await fetch(`/api/notes/${id}`);\n  if (!res.ok) throw new Error(`HTTP ${res.status}`);\n  return (await res.json()) as Note;  // a type assertion, not a runtime check\n}",
              "lang": "typescript"
            },
            {
              "p": "Read the example with your Python eyes. The `Note` type is a dataclass-like shape. The function is async and returns a Promise, which is TypeScript's equivalent of an awaitable. `fetch` is the built-in HTTP client. The last line only tells the compiler to trust that the JSON is a Note; nothing checks it, which is exactly the gap Zod fills."
            },
            {
              "h": "Where Next.js fits"
            },
            {
              "p": "Next.js is a React framework for full web applications. Pages and components can render on the server, and route handlers give you API endpoints in the same project. A common AI product setup is a Next.js front end that streams chat responses to the browser, talking either directly to model APIs or to a Python FastAPI service that does the heavy AI work. Libraries such as Vercel's AI SDK handle the streaming UI patterns."
            },
            {
              "p": "The split matters for your career. Teams that ship AI features fast often have one language across front end and back end, and that language is usually TypeScript. Teams with heavy data, evaluation and model work lean on Python. Knowing both lets you work on either side of the API."
            },
            {
              "h": "How to spend your time"
            },
            {
              "ul": [
                "First finish the Python path in this course; it is what AI engineering interviews test.",
                "Then read the TypeScript basics and build one small Next.js page that calls your Notes API.",
                "Skip advanced type gymnastics; you need everyday types, not puzzles."
              ]
            },
            {
              "key": "TypeScript is JavaScript with checked types, much like Python with enforced hints; learn enough to build a simple Next.js front end for your Python services."
            }
          ]
        },
        {
          "kind": "video",
          "title": "TypeScript in 100 Seconds",
          "youtubeId": "zQnBQ4tB3ZA",
          "channel": "Fireship",
          "minutes": 3,
          "why": "A quick overview of what TypeScript adds to JavaScript and how the compiler fits in. Watch it before opening the handbook."
        },
        {
          "kind": "read",
          "title": "TypeScript handbook",
          "url": "https://www.typescriptlang.org/docs/handbook/intro.html",
          "source": "Microsoft",
          "minutes": 600,
          "res": 10,
          "why": "Optional. Worth it if you target product-heavy startups. Start with 'TypeScript for the New Programmer' (or 'TypeScript for JavaScript Programmers' if you know JavaScript), then read The Basics, Everyday Types and Narrowing. Skip generics beyond the basics, decorators and the declaration files section."
        }
      ],
      "quiz": [
        {
          "q": "Every time you change one line of Python, `docker build` reinstalls all dependencies, taking minutes. What is the likely cause?",
          "options": [
            "The base image is too small to hold the installed packages",
            "Code is copied before dependencies are installed",
            "Docker doesn't cache layers that install Python packages",
            "The Dockerfile has no `EXPOSE` line, so caching is off"
          ],
          "answer": 1,
          "explain": "Layers are cached until an input changes, so copying the code first means any code change invalidates the install layer. Copy only the dependency files, install, then copy the code. `EXPOSE` is documentation and does not affect caching."
        },
        {
          "q": "A teammate's image on a public registry contains your `.env` file. How did it most likely get there?",
          "options": [
            "`COPY . .` ran with no `.dockerignore` entry that excludes `.env`",
            "`env_file` in compose copied the file into the image",
            "`docker build` includes local environment files by default",
            "`docker push` uploads the project folder with the image"
          ],
          "answer": 0,
          "explain": "`COPY . .` copies everything in the build context unless `.dockerignore` excludes it. `env_file` only injects variables into a running container. Revoke the exposed keys."
        },
        {
          "q": "Your compose API fails on startup with 'connection refused' to Postgres about half the time, and works on restart. What is the best fix?",
          "options": [
            "Add `sleep 30` to the API's start command in compose",
            "Publish port 5432 so the API can reach it on the host",
            "Add a health check and `condition: service_healthy`",
            "Use `localhost` as the host, which resolves faster"
          ],
          "answer": 2,
          "explain": "The container starts before Postgres accepts connections. A `pg_isready` health check on db, with `depends_on` waiting for it, orders startup correctly, and a short connection retry makes the app robust where compose is not present. A fixed sleep is fragile, and localhost would point at the API container itself."
        },
        {
          "q": "You need different database URLs for development, staging and production. What is the recommended approach?",
          "options": [
            "Build one image per environment, each with its URL baked in",
            "Commit all three URLs and pick one by the hostname",
            "Keep the URLs in a table and look one up on startup",
            "Build one image and set `DATABASE_URL` per environment"
          ],
          "answer": 3,
          "explain": "One image, configuration from environment variables: you test exactly what you ship, and secrets stay out of code. Baking URLs into images or code multiplies builds and leaks credentials, and a table of URLs can't be read until you already have a database connection."
        },
        {
          "q": "A new release passes CI but crashes on startup because a new column does not exist yet. What was missing from the deploy process?",
          "options": [
            "Running migrations before the code goes live",
            "Moving to a larger server before the new release",
            "Rebuilding the base image with the latest database driver",
            "Adding a unit test that checks for the column name"
          ],
          "answer": 0,
          "explain": "Code and schema must change together. Running migrations as a release step keeps them in sync. Unit tests with a fake database would not catch a missing production migration."
        },
        {
          "q": "In TypeScript you write `const note = (await res.json()) as Note`. The API changes and returns `title` as a number. What happens?",
          "options": [
            "The compiler reports a type error at the next build",
            "Nothing checks it, so the wrong type flows through",
            "`fetch` throws a `TypeError` when it parses the body",
            "The `as Note` cast converts the number to a string"
          ],
          "answer": 1,
          "explain": "`as Note` is a promise to the compiler, not a runtime check or a conversion, and types are erased when the code runs. Like Python hints, you need runtime validation at the boundary, for example with Zod."
        }
      ]
    }
  ],
  "exam": [
    {
      "q": "You must explain to an interviewer why you used async instead of threads to call an LLM API 1,000 times. Which explanation is most accurate?",
      "options": [
        "Async runs Python code on several CPU cores at once, while threads share one core",
        "Threads can't make network calls in Python, because the GIL blocks them",
        "The work is I/O-bound, and async overlaps the waiting cheaply on one thread",
        "Async calls use fewer tokens, so the API bills the whole batch for less"
      ],
      "answer": 2,
      "explain": "Async helps by overlapping waits, not by using more cores or fewer tokens. Threads can also do network I/O, but each costs more and can be switched at any point, which needs care with shared data."
    },
    {
      "q": "Your Notes API endpoint is `async def` and calls a synchronous database driver. Under load, latency rises for every endpoint. Which two fixes are valid?",
      "options": [
        "Use an async driver, or make the endpoint a plain `def`",
        "Add `await` before the driver calls, or use `async with`",
        "Raise the Postgres connection limit, or add a replica",
        "Wrap the calls in `try/except`, or lengthen the timeout"
      ],
      "answer": 0,
      "explain": "A blocking call in `async def` stalls the event loop. Either use non-blocking I/O or let FastAPI run a plain `def` endpoint in its thread pool. You cannot `await` a function that is not awaitable."
    },
    {
      "q": "Which status code should `POST /notes` return when the body is valid and the note is created, and which when `title` is missing?",
      "options": [
        "200 and 400",
        "201 and 404",
        "204 and 500",
        "201 and 422"
      ],
      "answer": 3,
      "explain": "201 Created signals a new resource. FastAPI returns 422 automatically when the body fails validation. 404 is for a missing resource, and 500 means the server failed."
    },
    {
      "q": "You review a PR that adds an endpoint which builds SQL with an f-string from a query parameter and has no tests. What is your top comment?",
      "options": [
        "Rename the endpoint so it follows the REST naming conventions",
        "Fix the SQL injection and add tests before merging",
        "Reformat the file with Ruff so that the style check passes",
        "Approve it now and open a ticket for the missing tests"
      ],
      "answer": 1,
      "explain": "Security and correctness come first, and they should block the merge: use query parameters, and include a test with a malicious input. Formatting is a linter's job, naming is minor, and a ticket for later leaves the hole open in production."
    },
    {
      "q": "Your CI is green but a teammate reports the app fails on a fresh clone with `docker compose up`. What is the most likely gap?",
      "options": [
        "The README doesn't explain how to install Docker first",
        "CI runs the tests but doesn't run Ruff on the code",
        "The app needs something that exists on your machine alone",
        "The Docker image in the registry has passed its expiry date"
      ],
      "answer": 2,
      "explain": "A fresh clone exposes everything not captured in the repository: undeclared dependencies, undocumented environment variables, manual setup steps. Declare dependencies, keep `.env.example` complete and test the one-command start."
    },
    {
      "q": "The `GET /notes?user_id=…` query is slow on a table with 5 million rows. What do you do first?",
      "options": [
        "Run `EXPLAIN ANALYZE` and check for a sequential scan",
        "Move the table to a new database on a larger, faster server",
        "Fetch all of the notes and filter them in Python",
        "Add an index on every column the table contains"
      ],
      "answer": 0,
      "explain": "Measure first, then fix the actual plan: if it shows a sequential scan, add an index on `user_id` (with the sort column if the query orders by it). Filtering in Python moves 5 million rows over the network, and indexing everything slows every write."
    },
    {
      "q": "An LLM returns JSON that sometimes lacks a required field. Where should validation happen in a FastAPI service?",
      "options": [
        "In the browser, once the response has arrived",
        "In the prompt, by asking the model for valid JSON",
        "In a database constraint, when the row is saved",
        "Right after the model call, against a Pydantic model"
      ],
      "answer": 3,
      "explain": "Validate at the boundary where untrusted data enters, and retry or return a clear error on ValidationError. Later checks fail far from the cause, and model output can be malformed even when JSON was requested."
    },
    {
      "q": "Which setup keeps your API key safe in a containerised FastAPI app?",
      "options": [
        "An `ENV LLM_API_KEY=...` line in the Dockerfile, with the image in a private registry",
        "A `SecretStr` read from the environment, with `.env` ignored by git and Docker",
        "A constant in `settings.py`, with the repository set to private on GitHub",
        "A query parameter from the front end, with the whole app served over HTTPS"
      ],
      "answer": 1,
      "explain": "Secrets come from the environment at run time (in production, set in the hosting platform) and never enter git or the image. Dockerfile ENV values are stored in the image, private repositories still leak through forks and clones, and query strings end up in logs."
    },
    {
      "q": "A test suite for the Notes API should be fast and reliable in CI. Which combination fits?",
      "options": [
        "`TestClient` with fakes, parametrized cases and a coverage floor",
        "Manual checks through `/docs`, with a release checklist to follow",
        "Real LLM and database calls, with retries for the flaky tests",
        "End-to-end tests against the deployed URL, run on each release"
      ],
      "answer": 0,
      "explain": "In-process tests with fakes are fast and deterministic, parametrize covers edges cheaply, and CI enforces it on every PR. Real external services make tests slow, costly and flaky."
    },
    {
      "q": "You want to update your feature branch with the latest `main` before review. Nobody else uses your branch. What is a clean approach?",
      "options": [
        "Delete the branch and copy your changes onto a fresh one by hand",
        "Fetch, rebase on `origin/main`, then push with plain `--force`",
        "Merge your branch into `main` locally, then push `main` to GitHub",
        "Fetch, rebase on `origin/main`, then push with `--force-with-lease`"
      ],
      "answer": 3,
      "explain": "Rebasing your own branch gives a linear history, and `--force-with-lease` refuses to overwrite remote commits you have not seen. Plain `--force` can destroy others' work, and pushing to `main` yourself skips review."
    }
  ]
};
