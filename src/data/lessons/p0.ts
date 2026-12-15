import type { LessonCourse } from "./types";

export const lessons: LessonCourse = {
  "courseId": "p0",
  "chapters": [
    {
      "id": "c1",
      "title": "The job you're training for",
      "summary": "What an applied AI engineer actually builds, and how the role differs from ML engineering, data science and research engineering.",
      "topics": [
        0,
        1
      ],
      "outcomes": [
        "Describe the day-to-day work of an applied AI engineer with a concrete example",
        "Tell apart applied AI engineer, ML engineer, data scientist and research engineer by what each one ships",
        "Explain the role in two sentences"
      ],
      "steps": [
        {
          "kind": "lesson",
          "title": "What an applied AI engineer builds",
          "minutes": 6,
          "body": [
            {
              "p": "An applied AI engineer builds products and features on top of **foundation models**. These are large models trained by someone else, such as Anthropic, OpenAI, Google or an open-weight lab. You reach them through an API, or you run an open model yourself. You don't train the model. You decide what goes into it, what comes out of it, and how the result fits into software that people use."
            },
            {
              "h": "A worked example"
            },
            {
              "p": "Say a company gets 2,000 support emails a day. The product team wants each email tagged (billing, bug, feature request), summarized in one line, and routed to the right team. For the easy ones, they also want a draft reply. Here is what you do as the applied AI engineer."
            },
            {
              "ol": [
                "Write the prompt and decide what context the model needs: the email, the list of tags with a definition for each, and a few labeled examples.",
                "Ask for **structured output**, for example JSON with a tag, a summary and a confidence, so your code can act on it. Validate it before you use it.",
                "Collect about 100 real emails with the correct tags and build an **eval**: a script that runs the system on those emails and scores the results.",
                "Try two or three models. Compare accuracy, latency and cost per email.",
                "Add guardrails. Low-confidence emails go to a human. Draft replies are never sent without review.",
                "Ship it behind an API. Log inputs, outputs, token counts and cost. Watch the scores over time, because real emails drift away from your test set."
              ]
            },
            {
              "p": "Look at the proportions. The API call itself is about ten lines of code. Most of the work is choosing context, measuring quality, handling failures and controlling cost."
            },
            {
              "h": "The daily loop"
            },
            {
              "ul": [
                "**Context and prompts:** what the model sees, in what order, with which instructions and examples.",
                "**Integration:** wiring models to your data (retrieval, databases) and to tools (APIs the model can call).",
                "**Evaluation:** test sets and scoring, so you know whether a change helped or hurt.",
                "**Cost and latency:** picking models, caching, batching, and keeping a feature affordable at scale.",
                "**Product judgment:** where the model should act alone, where a human checks, and what the user sees when it fails."
              ]
            },
            {
              "p": "Andrej Karpathy describes this as a new layer of software. In Software 1.0, people write code. In Software 2.0, neural network weights are learned from data. In Software 3.0, you program a large language model with natural language. An applied AI engineer works across all three: ordinary code around the model, prompts and context as part of the program, and sometimes a fine-tuned model."
            },
            {
              "h": "Trade-offs you live with"
            },
            {
              "p": "Models are probabilistic. The same input can give different outputs, so you design for variation instead of assuming one correct answer. Models also improve and get cheaper fast, so a design that was too expensive six months ago may be fine today. You depend on vendors, so you keep your code able to switch models and you re-run your evals when you do."
            },
            {
              "tip": "Common mistake: thinking the job is prompt writing. Prompts matter, but a system without an eval is a demo. You can't say a change made things better if you never measured it."
            },
            {
              "key": "An applied AI engineer turns foundation models into reliable product features, and most of the work is context, evaluation, failure handling and cost, not the API call."
            }
          ]
        },
        {
          "kind": "lesson",
          "title": "Four AI roles, side by side",
          "minutes": 6,
          "body": [
            {
              "p": "Job titles in AI overlap and companies use them loosely. The useful question is not the title but what the person ships. Here are four roles you will see in job posts, described by their output."
            },
            {
              "ul": [
                "**Applied AI engineer** (also called AI engineer or LLM engineer): ships product features that use foundation models. Works with model APIs, prompts, retrieval, tools, agents and evals. Their work is done when a feature works reliably for users at an acceptable cost.",
                "**ML engineer:** trains, deploys and maintains models, often their own. Works with feature pipelines, training jobs, model serving and monitoring (MLOps). Their work is done when a trained model runs in production and keeps performing.",
                "**Data scientist:** answers questions with data. Works with analysis, experiments such as A/B tests, statistics and predictive models. Their work is done when a decision is better informed.",
                "**Research engineer:** implements and scales new research. Works with training code, large training runs, new architectures and benchmarks. Their work is done when a new capability or result exists."
              ]
            },
            {
              "h": "One problem, four lenses"
            },
            {
              "p": "Take customer churn at a subscription company. The data scientist analyzes who leaves and why, and runs an experiment on a retention offer. The ML engineer trains a churn-prediction model on usage data and serves daily scores to the CRM. The research engineer, at a model lab, might work on making models better at reasoning over long customer histories. The applied AI engineer builds a feature that reads each at-risk customer's support history with an LLM, summarizes their complaints, and drafts a personal outreach email for the account manager."
            },
            {
              "p": "The applied AI engineer did not train anything. They combined an existing model, company data and product design, and then measured whether the summaries and drafts were good."
            },
            {
              "h": "What each role needs"
            },
            {
              "p": "ML and research engineers need deep machine learning: linear algebra, optimization, training dynamics and frameworks such as PyTorch. Data scientists need statistics and experiment design. Applied AI engineers need strong software engineering first. On top of that, they need a working model of how LLMs behave: tokens, context windows, sampling, embeddings, and why models hallucinate. That knowledge lets you debug, even if you never train a model yourself."
            },
            {
              "p": "To read a job post, look at the verbs and tools. Phrases like LLM, RAG, agents, evals, prompt design and API integration point to applied AI work. Phrases like PyTorch, training pipelines, distributed training and feature stores point to ML or research engineering."
            },
            {
              "tip": "Two opposite mistakes: believing you need a PhD to build with models (you don't), and skipping fundamentals because the API is easy (you will get stuck the first time output quality drops and you can't explain why)."
            },
            {
              "key": "Sort AI roles by what they ship: applied AI engineers ship features on existing models, ML engineers ship trained models, data scientists ship decisions, and research engineers ship new capabilities."
            }
          ]
        },
        {
          "kind": "lesson",
          "title": "Say it in two sentences",
          "minutes": 4,
          "body": [
            {
              "p": "One exit check for this course is to explain in two sentences what an applied AI engineer does. That sounds trivial. It isn't. If you can't say what you're training for, you can't tell whether a tutorial, course or side project moves you toward it."
            },
            {
              "h": "A simple structure"
            },
            {
              "ol": [
                "Sentence one: **what you build, and on what.** Product features or systems built on top of foundation models.",
                "Sentence two: **how you make it work.** Context, integration, evaluation, cost and reliability."
              ]
            },
            {
              "p": "Here is an example: “An applied AI engineer builds product features on top of foundation models like Claude, GPT and Gemini, such as assistants, extraction pipelines and agents. They design the context and tools the model gets, measure quality with evals, and keep the feature reliable and affordable in production.”"
            },
            {
              "h": "Weak versions and what's wrong with them"
            },
            {
              "ul": [
                "“Someone who works with AI.” Too vague. A data labeler and a lab researcher also work with AI.",
                "“Someone who trains AI models.” Wrong role. That describes ML or research engineering.",
                "“Someone who writes prompts.” Too narrow. It leaves out integration, evaluation and production work.",
                "“Someone who uses AI tools to code faster.” That describes any modern developer, not this role."
              ]
            },
            {
              "h": "Adjust for the listener"
            },
            {
              "p": "Keep the same two ideas and change the examples. For a non-technical friend: “I build the parts of apps that use AI models like ChatGPT or Claude, and I make sure they give good answers without costing a fortune.” For an engineer, name the work: retrieval, tool calling, structured outputs, evals. For a recruiter, add the outcome: features that ship and keep working in production. The core never changes: you build on existing models, and you make the result reliable."
            },
            {
              "p": "Your version should sound like you. Say it out loud. If it takes more than about 20 seconds, cut words. You will reuse it in your learning log, on your GitHub profile and when someone asks what you're studying."
            },
            {
              "tip": "Avoid buzzwords you can't yet explain. If your sentence says “agents” or “RAG”, be ready for the follow-up question “what's that?” By the end of this path you will be."
            },
            {
              "key": "A good definition names what you build (features on foundation models) and how you make it work (context, evals, cost, reliability)."
            }
          ]
        },
        {
          "kind": "read",
          "title": "The Rise of the AI Engineer",
          "url": "https://www.latent.space/p/ai-engineer",
          "source": "swyx, Latent Space",
          "minutes": 25,
          "why": "The 2023 essay that named the role. Read it all. Take away the core argument: a new kind of engineer sits between ML research and product, and the API made that possible. Note the diagram that places the AI engineer to the right of the API line. Skip the list of linked tools; many have changed since 2023.",
          "res": 0
        },
        {
          "kind": "video",
          "title": "Andrej Karpathy: Software Is Changing (Again)",
          "youtubeId": "LCEmiRjPEtQ",
          "channel": "Y Combinator",
          "minutes": 40,
          "why": "Watch it all. Focus on Software 1.0, 2.0 and 3.0, the idea of LLMs as a new kind of computer, and partial autonomy: products where a human supervises and the AI does more over time. That last idea is the design space you will work in.",
          "res": 1
        },
        {
          "kind": "video",
          "title": "The 1,000x AI Engineer: Swyx",
          "youtubeId": "qaJXBMwUkoE",
          "channel": "AI Engineer",
          "minutes": 9,
          "why": "Optional, for depth: the short talk version of the essay, from the first AI Engineer Summit in 2023. Watch for how swyx separates the AI engineer from the ML engineer. Tools mentioned are dated; the argument still holds."
        }
      ],
      "quiz": [
        {
          "q": "A team gets about 2,000 support emails a day and wants each one tagged and routed automatically. As the applied AI engineer, what do you build before you compare models?",
          "options": [
            "A model fine-tuned on last year's emails and their tags",
            "A labeled set of real emails and a script that scores the tags",
            "A detailed system prompt covering the known edge cases",
            "A dashboard of email volume, tags and routing by hour"
          ],
          "answer": 1,
          "explain": "Without an eval (labeled examples plus scoring) you can't compare models or prompts at all. Fine-tuning comes later, if ever, and a longer prompt is a guess until you can measure it."
        },
        {
          "q": "Which job post is most clearly an applied AI engineer role?",
          "options": [
            "Build distributed PyTorch training pipelines for our next foundation model",
            "Design A/B tests and analyze retention data to guide pricing decisions",
            "Build product features with model APIs, retrieval, tool calling and evals",
            "Maintain the feature store and retrain our fraud detection models weekly"
          ],
          "answer": 2,
          "explain": "Retrieval, tool calling, evals and model APIs are applied AI work. Training a foundation model is research or ML engineering, A/B tests and retention analysis are data science, and a feature store with weekly retraining is classic ML engineering."
        },
        {
          "q": "A friend says: “I can't become an AI engineer, I never studied linear algebra.” What's the most accurate reply?",
          "options": [
            "Right: using model APIs well takes graduate-level math first",
            "Math doesn't matter, because the API hides how models work",
            "Software skills and a working model of LLM behavior come first",
            "An AI coding assistant can stand in for understanding models"
          ],
          "answer": 2,
          "explain": "Applied AI engineers don't train models, so deep training math is optional. But the API doesn't hide everything: you need to understand tokens, context windows and sampling to debug quality and cost, and an assistant can't do that judging for you."
        },
        {
          "q": "In Karpathy's framing, what is Software 3.0?",
          "options": [
            "Programming a large language model with natural-language prompts",
            "Neural network weights learned from data, not written by hand",
            "Code that people write by hand in languages like Python and C++",
            "Software compiled to run on GPUs in place of ordinary CPUs"
          ],
          "answer": 0,
          "explain": "Software 1.0 is hand-written code, 2.0 is learned weights, and 3.0 is steering an LLM with natural language. Applied AI engineers work across all three."
        },
        {
          "q": "Your support-email feature tags 92% of test emails correctly. Three months later complaints rise, although nobody changed the code or the prompt. What is the most likely cause?",
          "options": [
            "The API key expired, so some emails are being left untagged",
            "Real emails have drifted away from your test set",
            "The model has gradually forgotten parts of its training data",
            "The eval script has developed a bug that miscounts correct tags"
          ],
          "answer": 1,
          "explain": "Inputs change over time, for example when a new product launches and brings new kinds of issues. Production logging plus periodic re-evaluation on fresh examples catches this. An expired key would cause errors, not quietly worse tags, and a deployed model doesn't forget."
        },
        {
          "q": "Which two-sentence description of the role is strongest?",
          "options": [
            "They work with AI to help companies adopt it. They know prompting well and follow new models closely.",
            "They train large models and tune hyperparameters. They also deploy the models and monitor them.",
            "They use AI coding assistants to ship software faster. They know many AI tools and when to use each.",
            "They build product features on foundation models. They design context and measure quality with evals."
          ],
          "answer": 3,
          "explain": "The strongest version says what is built (features on foundation models) and how it is made to work (context and evals, which keep it reliable and affordable). The others are vague, describe ML engineering, or describe any developer."
        }
      ]
    },
    {
      "id": "c2",
      "title": "Set up your machine",
      "summary": "Python managed with uv, an editor, git and a GitHub account: the setup every later course assumes.",
      "topics": [
        2
      ],
      "outcomes": [
        "Create a Python project with uv, add packages and run scripts in its environment",
        "Set up VS Code or Cursor to use the project's environment",
        "Use git and GitHub for the basic commit-and-push loop, without leaking secrets"
      ],
      "steps": [
        {
          "kind": "lesson",
          "title": "Python projects with uv",
          "minutes": 7,
          "body": [
            {
              "p": "Every course in this path uses Python 3.12 or newer, managed with **uv**. uv is a fast tool from Astral that replaces several older ones: pip for installing packages, venv for virtual environments, pyenv for installing Python versions, and pipx for command-line tools. One tool, one set of commands."
            },
            {
              "h": "Why environments matter"
            },
            {
              "p": "Each project needs its own set of packages at specific versions. If you install everything into one system Python, projects break each other: one needs version 1 of a library, another needs version 2. A **virtual environment** is a private folder of packages for one project. uv creates and manages it for you, in a folder called `.venv` inside the project."
            },
            {
              "h": "The commands you'll use every day"
            },
            {
              "ol": [
                "Install uv once, with the installer from the uv docs or with Homebrew on a Mac.",
                "`uv python install 3.12` downloads a Python version. You can skip this; uv fetches one when needed.",
                "`uv init my-project` creates a project folder with a `pyproject.toml` file, a `.python-version` file, a README and a small starter program. It also starts a git repository with a `.gitignore`.",
                "`uv add anthropic` adds a package. It updates `pyproject.toml`, records exact versions in `uv.lock`, and installs into `.venv`.",
                "`uv run script.py` runs a script inside the project's environment. You don't need to activate anything.",
                "`uv sync` makes `.venv` match the lock file. Use it after you clone a project or pull changes."
              ]
            },
            {
              "code": "curl -LsSf https://astral.sh/uv/install.sh | sh   # or: brew install uv\nuv init hello-ai && cd hello-ai\nuv add anthropic openai google-genai\nuv run python --version   # runs inside the project's environment",
              "lang": "bash"
            },
            {
              "h": "Worked example: what each file is for"
            },
            {
              "p": "After those commands, your project has a few files. `pyproject.toml` lists what you asked for, such as “anthropic, any recent version”. `uv.lock` records exactly what got installed, down to every sub-dependency, so a teammate or a server gets the same versions. `.python-version` pins the Python version. `.venv` holds the installed packages. Commit the first three to git. Never commit `.venv`: it is large, machine-specific, and rebuilt by `uv sync`."
            },
            {
              "h": "Trade-offs"
            },
            {
              "p": "uv is newer than pip, so some older tutorials won't mention it. Translate as you go: `pip install x` becomes `uv add x`, and `python script.py` becomes `uv run script.py`. For a quick throwaway experiment, `uv run --with requests script.py` runs a script with an extra package without adding it to the project. Conda is still common in data science, mainly for non-Python dependencies. You won't need it for this path."
            },
            {
              "tip": "Common mistake: running `pip install` while no environment is active, which installs into the system Python, then wondering why `uv run` can't find the package. Inside a uv project, always use `uv add`."
            },
            {
              "key": "Use one uv project per piece of work: `uv init`, `uv add`, `uv run`, and commit `pyproject.toml` and `uv.lock` but never `.venv`."
            }
          ]
        },
        {
          "kind": "read",
          "title": "uv documentation",
          "url": "https://docs.astral.sh/uv/",
          "source": "Astral",
          "minutes": 25,
          "why": "Read Getting started (installation, first steps) and the Projects guide. Make sure you understand the difference between `pyproject.toml` and `uv.lock`, and what `uv run` does. Skip the tools, scripts and pip-interface sections for now; come back when you need them.",
          "res": 3
        },
        {
          "kind": "video",
          "title": "Python Tutorial: UV - A Faster, All-in-One Package Manager to Replace Pip and Venv",
          "youtubeId": "AMdG7IjgSPM",
          "channel": "Corey Schafer",
          "minutes": 27,
          "why": "A clear walkthrough of uv from a well-known Python teacher. Watch the project workflow (init, add, run, sync, lock file). The parts on replacing pipx and pyenv are optional."
        },
        {
          "kind": "lesson",
          "title": "Editor, git and GitHub",
          "minutes": 7,
          "body": [
            {
              "p": "Three more pieces finish the setup: an editor, git for version control, and a GitHub account to publish your work. Every later course assumes all three."
            },
            {
              "h": "The editor"
            },
            {
              "p": "Use **VS Code** or **Cursor**. Cursor is built on VS Code, so extensions and settings carry over. Install the Python extension. Then open your project folder and select the interpreter inside `.venv`, so the editor's autocomplete and error checking see the same packages that `uv run` uses. If the editor underlines an import that runs fine in the terminal, the wrong interpreter is selected."
            },
            {
              "h": "Git, the five commands"
            },
            {
              "p": "Git records snapshots of your project, called commits. You'll use five commands almost every day: `git status` to see what changed, `git add` to stage files, `git commit -m \"message\"` to save a snapshot, `git push` to upload to GitHub, and `git pull` to download changes. Commit small and often, with messages that say why, like “add cost tracking to compare script”."
            },
            {
              "h": "GitHub"
            },
            {
              "p": "Create a free GitHub account with a professional username; it will appear on your portfolio. To push without typing passwords, install the GitHub CLI and run `gh auth login`, or set up an SSH key. Your public repositories become your portfolio, so the habits you form now are visible later."
            },
            {
              "h": "Worked example: protect secrets from day one"
            },
            {
              "p": "In the next chapter you'll store API keys in a file called `.env`. Before that file exists, make git ignore it. Open `.gitignore` in your project (uv init creates one) and add `.env` on its own line. Run `git status` after creating `.env`. If git lists it, your ignore rule isn't working: fix that before your first commit."
            },
            {
              "code": "# .gitignore\n.venv/\n.env\n__pycache__/",
              "lang": "text"
            },
            {
              "p": "Why so careful? Git keeps history. If you commit a key and delete it in the next commit, the key is still in the history and anyone with the repository can read it. Automated scanners look for leaked keys on public GitHub within minutes. GitHub's push protection blocks some known key formats, but don't rely on it."
            },
            {
              "tip": "If a key ever reaches a public repository, revoke it in the provider's console first and create a new one. Then clean up the repository. Deleting the file is not enough."
            },
            {
              "key": "Set up the editor to use the project's `.venv`, commit small and often, and add `.env` to `.gitignore` before you ever create the file."
            }
          ]
        },
        {
          "kind": "video",
          "title": "Git and GitHub for Beginners - Crash Course",
          "youtubeId": "RGOj5yH7evk",
          "channel": "freeCodeCamp.org",
          "minutes": 69,
          "why": "Optional, for depth: only if git is new to you. Watch up to and including pushing to GitHub and the basic branch workflow. Skip the rest for now; later courses cover branches and pull requests as you need them."
        }
      ],
      "quiz": [
        {
          "q": "You cloned a classmate's uv project. `uv run main.py` fails with “No module named anthropic”, and `pyproject.toml` does list anthropic. What do you run?",
          "options": [
            "`pip install anthropic`, to add the missing package",
            "`uv sync`, to install what the lock file records",
            "`uv init`, to set the project up again on your machine",
            "`python main.py`, to skip the uv environment"
          ],
          "answer": 1,
          "explain": "`uv sync` installs exactly what the lock file records into `.venv`. In practice `uv run` usually syncs for you, so if it still fails, check you're in the right folder. `pip install` may go into the wrong Python, `uv init` creates a new project, and bare `python` may not see the project's packages at all."
        },
        {
          "q": "Which files from a uv project belong in git?",
          "options": [
            "`pyproject.toml`, `uv.lock` and `.python-version`",
            "`pyproject.toml`, `uv.lock` and the `.venv` folder",
            "`pyproject.toml`, `.python-version` and `.env`",
            "`pyproject.toml` and `.python-version`, not `uv.lock`"
          ],
          "answer": 0,
          "explain": "The lock file is what makes installs reproducible, so commit it. `.venv` is large and machine-specific and gets rebuilt from the lock file. `.env` holds secrets and must never be committed."
        },
        {
          "q": "Your editor underlines `import openai` as missing, but `uv run script.py` works fine. What's wrong?",
          "options": [
            "The openai package was damaged during its install",
            "uv installed openai globally, not in the project",
            "The editor isn't using the Python interpreter from `.venv`",
            "The editor needs its own copy of the openai package"
          ],
          "answer": 2,
          "explain": "The editor checks imports with whichever interpreter is selected. Point it at the project's `.venv`. The package is installed, which is why `uv run` works."
        },
        {
          "q": "You committed a `.env` file with an API key, then deleted it in the next commit, and pushed both to a public repo. What should you do first?",
          "options": [
            "Nothing: the latest commit no longer holds the key",
            "Make the repository private so nobody can see the key",
            "Rewrite the git history to remove the file completely",
            "Revoke the key at the provider and create a new one"
          ],
          "answer": 3,
          "explain": "The key is in the history and may already have been scraped. Revoking it makes it useless, which is the only thing that stops misuse. Cleaning history and changing visibility come after."
        },
        {
          "q": "A tutorial says “run `pip install requests` then `python app.py`”. You're in a uv project. What do you type?",
          "options": [
            "`uv add requests` then `uv run app.py`",
            "`pip install requests` then `uv run app.py`",
            "`uv init requests` then `python app.py`",
            "`uv sync` then `uv run app.py`"
          ],
          "answer": 0,
          "explain": "`uv add` records the dependency and installs it into the project environment, and `uv run` runs inside that environment. `uv sync` installs only what is already declared, and mixing in pip or bare python risks using a different interpreter."
        },
        {
          "q": "Why does this path ask you to set up GitHub in the first week rather than later?",
          "options": [
            "uv needs a GitHub repository to resolve and lock packages",
            "Public repos become your portfolio, and good habits form early on",
            "AI coding assistants read your code from GitHub repositories",
            "git needs a GitHub account before it can record commits"
          ],
          "answer": 1,
          "explain": "Git works locally without GitHub, and uv doesn't need it. The reason is career and habit: public, steady work is your evidence, and safe habits like ignoring secrets stick when they start on day one."
        }
      ]
    },
    {
      "id": "c3",
      "title": "API keys, costs and spending limits",
      "summary": "Get API access to Claude, OpenAI and Gemini, keep keys safe, understand how a bill is computed, cap your spend, and call all three from one script.",
      "topics": [
        3
      ],
      "outcomes": [
        "Store API keys safely and load them from the environment",
        "Compute the cost of a call from its token usage and the price per million tokens",
        "Tell a hard spend limit from an alert, and set a monthly limit with each provider",
        "Run one Python script that calls three providers and reports tokens and cost"
      ],
      "steps": [
        {
          "kind": "lesson",
          "title": "API keys and how to keep them safe",
          "minutes": 6,
          "body": [
            {
              "p": "An **API key** is a long secret string that identifies you to a provider. Whoever holds it can make requests that are billed to your account. Treat it like a credit card number that anyone can use without a PIN."
            },
            {
              "h": "Where keys live"
            },
            {
              "p": "Your code should never contain a key. Instead, the key lives in an **environment variable**, a named value the operating system passes to your program. The official SDKs read standard names automatically: `ANTHROPIC_API_KEY` for Claude, `OPENAI_API_KEY` for OpenAI, and `GEMINI_API_KEY` for Gemini. If the variable is set, a client created with no arguments just works."
            },
            {
              "p": "For a project, put the keys in a `.env` file at the project root, one per line. Make sure `.gitignore` lists `.env`. Then run your script with `uv run --env-file .env script.py`, and uv loads the file into the environment for that run."
            },
            {
              "code": "# .env  (listed in .gitignore, never committed)\nANTHROPIC_API_KEY=sk-ant-...\nOPENAI_API_KEY=sk-...\nGEMINI_API_KEY=...",
              "lang": "text"
            },
            {
              "h": "Signing in instead of a key, for Claude"
            },
            {
              "p": "For your own machine, Anthropic also offers a browser sign-in through its `ant` command-line tool: run `ant auth login`, approve in the browser, and the Claude SDK picks up the credential with no key to copy or store. It's the recommended option for local development. You still need real API keys for servers and CI, and for OpenAI and Gemini."
            },
            {
              "h": "Good habits"
            },
            {
              "ul": [
                "One key per project, with a name that says where it's used, such as “learning-laptop”. When you need to revoke it, you know what breaks.",
                "Never paste a key into code, a notebook cell, a screenshot, a chat message or a prompt to an AI assistant.",
                "If you suspect a leak, revoke first and investigate second. Creating a new key takes a minute.",
                "Free tiers can have different data terms. For example, Google says free-tier Gemini usage may be used to improve its products, while paid usage isn't. Don't send private data on a free tier."
              ]
            },
            {
              "h": "Worked example: a failed call"
            },
            {
              "p": "You run your script and get an authentication error from one provider. Check three things in order. First, is the variable name spelled exactly right? Second, did you run with `--env-file .env`, or from a different folder where `.env` doesn't exist? Third, does the key belong to the account that has credit? Most key errors are one of these."
            },
            {
              "tip": "Common mistake: an old key exported in your shell profile silently wins over the one in `.env`, and you spend an hour debugging the wrong account. Keep keys in one place per project."
            },
            {
              "key": "Keep keys out of code: store them in a git-ignored `.env`, load them as environment variables, and revoke immediately if one leaks."
            }
          ]
        },
        {
          "kind": "lesson",
          "title": "Tokens, prices and how a bill is computed",
          "minutes": 7,
          "body": [
            {
              "p": "Model APIs charge by the **token**, not by the request. A token is a chunk of text, often part of a word. Each model family has its own tokenizer, so the same sentence can be a different number of tokens on Claude, GPT and Gemini. As a rough rule for English, a token is about three quarters of a word. Never budget on that rule: every response reports the exact counts in a usage field."
            },
            {
              "h": "Input and output are priced differently"
            },
            {
              "p": "**Input tokens** are everything you send: system prompt, conversation history, documents, tool definitions and your question. **Output tokens** are everything the model generates. Output costs several times more per token than input on every major provider. Prices are quoted in dollars per million tokens."
            },
            {
              "p": "Many current models also **think** before answering. Claude calls these thinking tokens, OpenAI calls them reasoning tokens, and Gemini calls them thought tokens. You usually don't see this text, but you pay for it at the output rate. That's why a short answer can still cost more than you expect."
            },
            {
              "h": "The formula"
            },
            {
              "p": "Cost equals input tokens times the input price divided by one million, plus output tokens times the output price divided by one million. Output tokens include any thinking."
            },
            {
              "h": "Worked example"
            },
            {
              "p": "In December 2026, Claude Opus 5.5 lists 4 dollars per million input tokens and 20 dollars per million output tokens. Prices change, so always check the provider's pricing page. Say you send a 50-token question and get back 400 output tokens, including thinking. Input costs 50 times 4 divided by a million, which is 0.0002 dollars. Output costs 400 times 20 divided by a million, which is 0.008 dollars. The total is about 0.0082 dollars, under one cent. A thousand calls like that cost about 8 dollars."
            },
            {
              "code": "def cost_usd(tokens_in, tokens_out, price_in, price_out):\n    \"\"\"Prices are USD per 1M tokens. tokens_out must include thinking tokens.\"\"\"\n    return tokens_in * price_in / 1_000_000 + tokens_out * price_out / 1_000_000\n\ncost_usd(50, 400, 4.00, 20.00)  # 0.0082",
              "lang": "python"
            },
            {
              "h": "Where bills explode"
            },
            {
              "ul": [
                "**Conversation history.** The API is stateless, so a chat resends the whole history every turn. Turn 30 pays for turns 1 to 29 again as input.",
                "**Big documents.** Pasting a 300-page PDF into every request multiplies input cost by every request.",
                "**Loops and agents.** A bug that retries forever, or an agent that takes 50 steps, makes many calls from one click.",
                "**Expensive models for easy tasks.** A top-tier model for simple classification can cost far more than needed. Later courses cover model choice and caching."
              ]
            },
            {
              "tip": "Common mistake: estimating cost from the length of the visible answer. Read the usage field from every response and log it. Thinking tokens are invisible but billed."
            },
            {
              "key": "Cost is input tokens times input price plus output tokens (including thinking) times output price, so read the usage field on every response instead of guessing."
            }
          ]
        },
        {
          "kind": "lesson",
          "title": "Hard limits, alerts and prepaid credit",
          "minutes": 6,
          "body": [
            {
              "p": "Before you write code that loops, cap what it can spend. There are three kinds of control, and mixing them up is the classic beginner mistake."
            },
            {
              "ul": [
                "**Prepaid credit.** You load money first and calls draw it down. When it's gone, calls fail. This is a natural cap, as long as automatic reload is off or has its own monthly limit.",
                "**Hard spend limit.** A monthly cap you set. Once tracked spend reaches it, requests fail with an error until the next month or until you raise the cap.",
                "**Alert or notification.** An email when spend passes an amount. It warns you. It does not stop anything."
              ]
            },
            {
              "h": "What each provider offers (December 2026)"
            },
            {
              "p": "Consoles change their menus often. Use these as a map, and follow the current docs for the exact clicks."
            },
            {
              "ul": [
                "**Anthropic (Claude Console):** prepaid credits, plus a Spend limits page where you set a monthly spend limit for the organization and for each workspace, and email notifications.",
                "**OpenAI:** prepaid credits with optional auto-recharge, and hard monthly spend limits at three levels: organization, project and individual API key. When one is reached, requests return a 429 error with a code that names the limit. Alerts are separate and only notify.",
                "**Google Gemini (AI Studio):** a free tier, and paid prepay billing. On the Spend page you can set a monthly spend cap per project, and the auto-reload settings have their own monthly limit."
              ]
            },
            {
              "h": "Caps aren't instant"
            },
            {
              "p": "Billing systems run a little behind real usage. Google notes that billing data can take around ten minutes to process, and OpenAI notes that spend can slightly exceed a hard limit. Long-running jobs such as batches or agent sessions can overshoot. So a cap limits the damage. It doesn't make a runaway loop free."
            },
            {
              "h": "Worked example: a sensible learning setup"
            },
            {
              "p": "For this path, set a monthly cap of about 20 to 50 dollars with each provider. Load a modest amount of credit, and keep automatic reload off or capped. Add an alert at half the cap, so you hear about unusual spend before you hit the wall. Write down in your log which provider has a hard limit and which only alerts, because you will forget."
            },
            {
              "p": "Then plan for the limit being hit. Your code should catch the error, print a clear message about which provider failed, and stop, rather than retrying in a loop."
            },
            {
              "tip": "Common mistake: setting an alert and believing you set a cap. Read the setting's description: if it says notify or email, it won't stop traffic."
            },
            {
              "key": "Use prepaid credit with no uncapped auto-reload, plus a hard monthly limit at each provider, plus an alert at half the limit, and remember caps lag a few minutes."
            }
          ]
        },
        {
          "kind": "read",
          "title": "Claude API: get started",
          "url": "https://platform.claude.com/docs/en/get-started",
          "source": "Anthropic",
          "minutes": 20,
          "why": "Do the Python path end to end: create a Console account, sign in with `ant auth login` or create an API key, install the SDK and make your first call. Look at the usage block in the JSON output; it's where your cost data comes from. Skip the other language tabs.",
          "res": 4
        },
        {
          "kind": "read",
          "title": "OpenAI API quickstart",
          "url": "https://developers.openai.com/api/docs/quickstart",
          "source": "OpenAI",
          "minutes": 20,
          "why": "Create an API key, set `OPENAI_API_KEY`, and run the Python example. It uses the Responses API (`client.responses.create`), which is the current interface. Skip the sections on other languages and advanced features for now.",
          "res": 5
        },
        {
          "kind": "read",
          "title": "Gemini API quickstart",
          "url": "https://aistudio.google.com/docs/get-started",
          "source": "Google",
          "minutes": 20,
          "why": "Get a key from Google AI Studio, set `GEMINI_API_KEY`, install `google-genai` and run the first Python example. The free tier is handy for experiments, but its data terms differ from paid. Read the first call only; streaming, tools and agents come in later courses.",
          "res": 6
        },
        {
          "kind": "practice",
          "ex": 1,
          "title": "Set a monthly spend limit with each provider",
          "brief": "Cap what each account can spend at roughly 20 to 50 dollars a month before you write any code that loops.",
          "steps": [
            "Claude Console: open the Spend limits page under billing. Set a monthly spend limit (organization, and your workspace if you created one) and add an email notification at about half that amount.",
            "OpenAI platform: open the organization limits page and set a monthly spend limit with the option to enforce a hard limit turned on. Optionally also set a limit on your project or on the key you created.",
            "Google AI Studio: on the Spend page, set a monthly spend cap for your project. If you prepay with auto-reload, set its monthly limit too, or leave auto-reload off.",
            "For each provider, check whether automatic reload or recharge is on, and turn it off or cap it.",
            "Write a short table in your notes or log: provider, limit amount, hard limit or alert only, and where you set it."
          ],
          "check": [
            {
              "q": "On OpenAI you set both a spend alert and a hard limit. Which statement is right?",
              "options": [
                "The alert and the hard limit both make requests fail",
                "The alert only notifies; the hard limit fails requests",
                "The alert fails requests; the hard limit only notifies",
                "Both take effect when the monthly invoice is issued"
              ],
              "answer": 1,
              "explain": "Alerts notify and traffic continues. A hard limit makes affected requests fail with a 429 error that names the limit, until the next cycle or until you raise it."
            },
            {
              "q": "Your Gemini project cap is 20 dollars, yet the month ends at 20.40 dollars. Why?",
              "options": [
                "Billing data lags behind usage, so late calls can overshoot the cap",
                "The cap covers free-tier use, and paid calls are billed apart",
                "Caps are set in tokens, so the dollar total is an estimate",
                "Google adds a small fixed fee once a project reaches its cap"
              ],
              "answer": 0,
              "explain": "Caps are enforced on billing data that can lag by around ten minutes, and long-running jobs can overshoot. The cap limits damage; it isn't instant."
            },
            {
              "q": "Which combination gives you the firmest ceiling on monthly spend while learning?",
              "options": [
                "A large prepaid balance, auto-reload on, and an email alert",
                "Uncapped auto-reload, plus a hard limit set well above budget",
                "A modest balance, auto-reload on, and an alert at your budget",
                "A modest prepaid balance, auto-reload off, and a hard limit"
              ],
              "answer": 3,
              "explain": "Prepaid credit that doesn't reload and a hard limit both stop spend. An alert alone stops nothing, auto-reload keeps buying credit, and a limit far above your budget stops spend too late. If you do want auto-reload, put a monthly cap on it."
            }
          ]
        },
        {
          "kind": "lesson",
          "title": "One script, three providers",
          "minutes": 8,
          "body": [
            {
              "p": "Now you'll call Claude, GPT and Gemini from one Python script and print the tokens and cost of each call. It's the exit check for this course, and it teaches something useful: the three SDKs look alike but differ in the details, especially in how they report usage."
            },
            {
              "h": "The three calls"
            },
            {
              "p": "**Claude** uses the Messages API. You create a client, call `messages.create` with a model, a maximum number of output tokens and a list of messages, then read text blocks from the content. Usage has `input_tokens` and `output_tokens`, and output already includes thinking."
            },
            {
              "p": "**OpenAI** uses the Responses API. You call `responses.create` with a model and an input string, then read `output_text`. Usage has `input_tokens` and `output_tokens`, and output already includes reasoning tokens."
            },
            {
              "p": "**Gemini**, in the current quickstart, uses the Interactions API through the `google-genai` package. You call `interactions.create` with a model and an input, then read `output_text`. Usage reports `total_input_tokens` and `total_output_tokens`, and reports thinking separately as `total_thought_tokens`. Thought tokens are billed at the output rate, so you add them to the output count yourself."
            },
            {
              "code": "# compare.py  run with: uv run --env-file .env compare.py\nimport anthropic\nfrom openai import OpenAI\nfrom google import genai\n\nPROMPT = \"In two sentences, what does an applied AI engineer do?\"\n\n# USD per 1M tokens (input, output), from each pricing page in Dec 2026.\n# Prices change: check them before you trust the totals.\nPRICES = {\n    \"claude-opus-5-5\": (4.00, 20.00),\n    \"gpt-6.3-astra\": (8.00, 40.00),\n    \"gemini-4-hydrogen\": (1.50, 7.50),\n}\n\ndef cost(model, tokens_in, tokens_out):\n    p_in, p_out = PRICES[model]\n    return tokens_in * p_in / 1_000_000 + tokens_out * p_out / 1_000_000\n\ndef call_claude():\n    model = \"claude-opus-5-5\"\n    msg = anthropic.Anthropic().messages.create(\n        model=model,\n        max_tokens=2000,\n        output_config={\"effort\": \"low\"},  # less thinking for a simple question\n        messages=[{\"role\": \"user\", \"content\": PROMPT}],\n    )\n    text = \"\".join(b.text for b in msg.content if b.type == \"text\")\n    return model, text, msg.usage.input_tokens, msg.usage.output_tokens\n\ndef call_openai():\n    model = \"gpt-6.3-astra\"\n    resp = OpenAI().responses.create(model=model, input=PROMPT)\n    return model, resp.output_text, resp.usage.input_tokens, resp.usage.output_tokens\n\ndef call_gemini():\n    model = \"gemini-4-hydrogen\"\n    it = genai.Client().interactions.create(model=model, input=PROMPT)\n    u = it.usage\n    out = (u.total_output_tokens or 0) + (u.total_thought_tokens or 0)\n    return model, it.output_text, u.total_input_tokens, out\n\ntotal = 0.0\nfor call in (call_claude, call_openai, call_gemini):\n    try:\n        model, text, t_in, t_out = call()\n    except Exception as e:  # one failing provider shouldn't hide the others\n        print(f\"{call.__name__} failed: {e}\\n\")\n        continue\n    c = cost(model, t_in, t_out)\n    total += c\n    print(f\"--- {model}: {t_in} in, {t_out} out, ${c:.5f}\")\n    print(text.strip(), \"\\n\")\nprint(f\"Total: ${total:.5f}\")",
              "lang": "python"
            },
            {
              "h": "Design choices in this script"
            },
            {
              "ul": [
                "Prices live in one dictionary, so you update one place when they change.",
                "Each provider has its own small function that returns the same four things: model, text, input tokens and output tokens. Normalizing like this is the start of a provider-agnostic layer, which later courses build on.",
                "Each call is wrapped so that one failure, such as a missing key or a hit spend limit, prints a message and the other providers still run.",
                "No keys appear in the code. All three clients read them from the environment."
              ]
            },
            {
              "h": "Reading the results"
            },
            {
              "p": "Run it a few times. You'll notice three things. Answers differ in length and style between models, and even between runs of the same model. Output tokens dominate the cost. And thinking can make output counts much larger than the visible text suggests. Compare the totals with each provider's usage dashboard a few minutes later; they should roughly match."
            },
            {
              "tip": "Model names change every few months. If you get a model-not-found error, check the provider's models page and update the name and the price together."
            },
            {
              "key": "Wrap each provider in a function that returns the same shape (text, input tokens, output tokens), add thinking tokens where a provider reports them separately, and keep prices in one place."
            }
          ]
        },
        {
          "kind": "practice",
          "ex": 0,
          "title": "Call Claude, GPT and Gemini from one script and report cost",
          "brief": "Build `compare.py`: one prompt, three providers, and for each call the tokens used and the cost in dollars, plus a total.",
          "steps": [
            "Create a project: `uv init three-providers`, then `cd three-providers`.",
            "Add the SDKs: `uv add anthropic openai google-genai`.",
            "Create `.env` with ANTHROPIC_API_KEY, OPENAI_API_KEY and GEMINI_API_KEY. Confirm `.env` is in `.gitignore` and that `git status` doesn't list it.",
            "Write `compare.py` following the lesson. Look up current model names and prices on each provider's models and pricing pages, and put them in the PRICES dictionary.",
            "Run `uv run --env-file .env compare.py`. Fix any errors one provider at a time.",
            "Run it three times. Note how tokens, cost and answers vary between runs.",
            "Open each provider's usage page later that day and check that the spend roughly matches your script's totals. Commit the script, not the `.env`."
          ],
          "check": [
            {
              "q": "In your script, which provider reported thinking tokens in a separate field that you had to add to the output count yourself?",
              "options": [
                "Claude, in `usage.thinking_tokens`",
                "OpenAI, in `usage.thought_tokens`",
                "Gemini, in `usage.total_thought_tokens`",
                "None: all three count thinking as output"
              ],
              "answer": 2,
              "explain": "Gemini's Interactions API reports thought tokens separately from `total_output_tokens`, and they're billed as output. Claude and OpenAI already include thinking or reasoning in `output_tokens`."
            },
            {
              "q": "You ran `uv run compare.py` and every provider failed with an authentication error, though your `.env` file is correct. What's the most likely fix?",
              "options": [
                "Reinstall the three SDKs with `uv sync --reinstall`",
                "Load the keys with `uv run --env-file .env compare.py`",
                "Paste the keys into the script and pass them to each client",
                "Create new keys, since the old ones must have expired"
              ],
              "answer": 1,
              "explain": "`uv run` doesn't read `.env` unless you pass `--env-file` (or set it up another way). All three failing at once points to missing keys, not three expired ones, and pasting keys into code is exactly what you should never do."
            },
            {
              "q": "Across your runs, what drove most of the cost of each call?",
              "options": [
                "Output tokens, which include hidden thinking",
                "Input tokens, since the prompt is sent to three providers",
                "Request fees, which each provider charges on every call",
                "Response time, since slower calls are billed for longer"
              ],
              "answer": 0,
              "explain": "With a short prompt, input is tiny. Output tokens are priced several times higher and include hidden thinking, so they dominate. Providers charge per token, not per request or per second."
            }
          ]
        }
      ],
      "quiz": [
        {
          "q": "A classmate's notebook has `client = OpenAI(api_key=\"sk-...\")` with the real key in it, and they want to push it to GitHub. What do you suggest?",
          "options": [
            "Push it as is, but make the GitHub repository private first",
            "Base64-encode the key so that nobody can read it in the code",
            "Put a new key in a git-ignored `.env` and revoke this one",
            "Split the key across two cells so secret scanners can't find it"
          ],
          "answer": 2,
          "explain": "Load the key as `OPENAI_API_KEY` and the SDK reads it from the environment, so `OpenAI()` needs no arguments. Since the key was already in a file headed for git, revoking it is prudent. Private repos get shared, and encoding or splitting a key is not protection."
        },
        {
          "q": "A model costs 2 dollars per million input tokens and 10 dollars per million output tokens. A call uses 1,000 input tokens and 500 output tokens. What does it cost?",
          "options": [
            "0.0070 dollars",
            "0.0120 dollars",
            "0.0060 dollars",
            "0.0150 dollars"
          ],
          "answer": 0,
          "explain": "Input: 1,000 × 2 / 1,000,000 = 0.002. Output: 500 × 10 / 1,000,000 = 0.005. Total 0.007 dollars. Swapping the prices or adding the token counts before pricing gives the wrong answers."
        },
        {
          "q": "A model's visible answer is 40 words, yet the response reports 1,200 output tokens. What explains it?",
          "options": [
            "The tokenizer splits words into single letters and spaces",
            "Hidden thinking tokens are billed as part of the output count",
            "The provider rounds short answers up to a minimum charge",
            "The prompt and system message are counted as output too"
          ],
          "answer": 1,
          "explain": "Reasoning models generate thinking tokens you may not see, billed at the output rate. Tokens are word pieces, not letters, there's no minimum charge, and the prompt is counted as input."
        },
        {
          "q": "Your chatbot's cost per message grows steadily the longer a conversation lasts. Why?",
          "options": [
            "Providers raise the token price as a conversation gets longer",
            "The model slows down over time, and providers bill by duration",
            "Output tokens cost more after the first turn of a conversation",
            "The full history is resent as input on every turn, so it grows"
          ],
          "answer": 3,
          "explain": "The API is stateless, so each turn includes all previous turns as input. Later courses cover caching and trimming history to control this."
        },
        {
          "q": "You set an email alert at 30 dollars on a provider and nothing else. A bug loops overnight. What happens?",
          "options": [
            "Requests start failing once spend reaches 30 dollars",
            "You get an email at 30 dollars and spending continues",
            "The provider pauses your API key until you respond to the email",
            "The loop is slowed down until the next billing cycle"
          ],
          "answer": 1,
          "explain": "Alerts notify; they don't stop traffic. Only a hard limit or running out of prepaid credit (with no uncapped auto-reload) stops spend."
        },
        {
          "q": "Your script hits a provider's hard spend limit. What should the code do?",
          "options": [
            "Wait a few seconds and retry until the request goes through",
            "Switch to a second API key so that the work can continue",
            "Catch the error and report what failed and why",
            "Return an empty answer so the comparison table still prints"
          ],
          "answer": 2,
          "explain": "A spend limit won't clear by retrying, and retry loops are how bills explode. Surface the error clearly, then continue with or stop the other work. Rotating keys to dodge your own cap defeats its purpose, and an empty answer hides the failure."
        },
        {
          "q": "Why does the compare script give each provider its own function that returns the same four values?",
          "options": [
            "The rest of the code can treat providers alike",
            "The SDKs require calls to be made from inside a function",
            "Separate functions make the three calls run in parallel",
            "Python can't use three provider SDKs in the same module safely"
          ],
          "answer": 0,
          "explain": "Normalizing to one shape (text, tokens in, tokens out) hides each SDK's differences, so a new provider is just one new function. It's the first step toward a provider-agnostic layer; it doesn't make calls parallel by itself."
        }
      ]
    },
    {
      "id": "c4",
      "title": "Learn with AI, in public",
      "summary": "Use AI assistants as a tutor without skipping the learning, and start a public weekly log that turns your study into evidence.",
      "topics": [
        4
      ],
      "outcomes": [
        "Use an AI assistant for hints, explanations and review without letting it do the learning for you",
        "Run a weekly learning log in a public GitHub repo",
        "Spot when you're copying instead of understanding, and correct course"
      ],
      "steps": [
        {
          "kind": "lesson",
          "title": "A tutor, not a ghostwriter",
          "minutes": 7,
          "body": [
            {
              "p": "AI coding assistants such as Claude Code, Cursor, GitHub Copilot and ChatGPT can write most of the exercises in this path for you. That's exactly the risk. If the assistant writes the code, you get a working script and learn very little. You'll find out in an interview, or the first time the generated code breaks and you can't tell why."
            },
            {
              "p": "The fix is not to avoid assistants. You'll use them every day as an applied AI engineer, and learning to work with them well is part of the job. The fix is to decide **which role** the assistant plays: tutor, reviewer or pair programmer, not ghostwriter."
            },
            {
              "h": "Rules that keep the learning"
            },
            {
              "ol": [
                "**Attempt first.** Spend at least 15 to 20 minutes on your own attempt before you ask. Struggling is where the learning happens.",
                "**Ask for hints, not answers.** Say: “Don't write the code. Give me a hint about what I'm missing.” Most assistants now offer a study or learning mode that does this by default.",
                "**Predict, then run.** Before you run code, yours or generated, write down what you expect it to print. Wrong predictions show you exactly what you don't understand yet.",
                "**Explain it back.** After the assistant explains something, explain it back in your own words and ask it to find the gaps.",
                "**Read every line you keep.** If you can't explain a line, either ask about it or delete it.",
                "**Use it as a reviewer.** Once your version works, ask: “Review this like a senior engineer. What would break in production?”"
              ]
            },
            {
              "h": "Worked example"
            },
            {
              "p": "You're writing the three-provider script and Gemini returns an error about the model name. The ghostwriter approach: paste the error and the whole file, accept the fix, move on. You learned nothing about where model names come from."
            },
            {
              "p": "The tutor approach: you ask, “What does this error mean, and where would I look to find valid model names? Don't fix it for me.” The assistant points you to the models page. You fix it yourself, and you've learned that model names change and where to check. Next time, you won't need to ask."
            },
            {
              "h": "Trade-offs"
            },
            {
              "p": "Tutor mode is slower today and faster over a month. For things that aren't the point of the exercise, such as boilerplate, a regex or a config format, it's fine to let the assistant write it. Decide what the learning goal of each exercise is and protect that part."
            },
            {
              "p": "Remember that assistants are wrong sometimes, confidently. They may suggest an outdated SDK method or a model that no longer exists. Check facts against official docs, which is the same habit you need when building with models."
            },
            {
              "tip": "A warning sign: you finished an exercise and can't rebuild it from a blank file without the assistant. If so, close the chat and try. Whatever you get stuck on is what to study next."
            },
            {
              "key": "Use AI assistants for hints, explanations and review, attempt first, and never keep a line of code you can't explain."
            }
          ]
        },
        {
          "kind": "lesson",
          "title": "A learning log that compounds",
          "minutes": 5,
          "body": [
            {
              "p": "This path asks you to keep a public weekly log in a GitHub repo called ai-engineering-journey. It takes about 15 minutes a week and pays off in three ways."
            },
            {
              "ul": [
                "**Accountability.** A visible weekly entry makes it harder to drift for a month without noticing.",
                "**Memory.** Writing what broke and how you fixed it turns one-off struggles into knowledge you can find later.",
                "**Evidence.** A hiring manager trusts a steady record of real work over a list of course certificates. Your log shows how you think, not just what you finished."
              ]
            },
            {
              "h": "A template that works"
            },
            {
              "code": "# Week 00: Orient and set up\n\n## What I built\n- compare.py: calls Claude, GPT and Gemini, prints tokens and cost\n\n## What broke and how I fixed it\n- Gemini model name not found: checked the models page, updated name + price\n\n## What I learned\n- Thinking tokens are billed as output, so short answers can still cost more\n\n## Numbers\n- Hours: 6   |   API spend this week: $0.40\n\n## Next week\n- Start Python fundamentals course",
              "lang": "text"
            },
            {
              "p": "Each section has a job. “What I built” links to code. “What broke” is the most valuable part, because it records real debugging. “What I learned” forces you to compress the week into a few claims you could defend. “Numbers” keeps you honest about time and spend. “Next week” is a commitment you'll check against in seven days."
            },
            {
              "h": "Rules for a public log"
            },
            {
              "ul": [
                "Be specific. “Learned about tokens” is useless. “Output tokens cost several times more than input, and thinking counts as output” is useful.",
                "Keep it short. Five bullet points beat a blog post you never finish.",
                "Write it in the same week, while the details are fresh.",
                "Never paste keys, private data or employer code. The `.gitignore` rule applies here too."
              ]
            },
            {
              "h": "How the log grows"
            },
            {
              "p": "Each course in this path ends with an exercise or a project. Link each one from that week's entry, so the log becomes an index of everything you've built. Once a month, reread the last four entries. You'll spot patterns, such as the same kind of bug recurring or a topic you keep postponing, and you can adjust the next month's plan. Sharing entries on social media is optional. The repo alone is enough to be useful."
            },
            {
              "tip": "Common mistake: waiting until something is impressive before you publish. A log of honest, small steps is more convincing than a polished project that appears from nowhere."
            },
            {
              "key": "A short, specific weekly log of what you built, what broke, what you learned, your numbers and your next step turns study into public evidence."
            }
          ]
        },
        {
          "kind": "video",
          "title": "How I use LLMs",
          "youtubeId": "EWvNQjAaOHw",
          "channel": "Andrej Karpathy",
          "minutes": 131,
          "why": "A power user's tour of what chat models can do. Watch the first hour or so: how a chat works underneath (tokens, the context window, starting new chats), thinking models, and tools such as search and deep research. Later parts on voice, images and video are optional. It's from early 2025, so specific apps and model names have changed; the habits haven't.",
          "res": 2
        },
        {
          "kind": "practice",
          "ex": 2,
          "title": "Start your public learning log",
          "brief": "Create a public GitHub repo, ai-engineering-journey, with a weekly log template and your first entry.",
          "steps": [
            "On GitHub, create a new public repository named ai-engineering-journey. Tick “Add a README”.",
            "Clone it: `git clone` with the repo's URL, then `cd ai-engineering-journey`.",
            "Add a `.gitignore` containing `.env`, and a `log/` folder with `TEMPLATE.md` using the sections from the lesson: what I built, what broke and how I fixed it, what I learned, numbers, next week.",
            "Copy the template to `log/week-00.md` and fill it in for this course. Link to your compare script.",
            "Edit README.md: your two-sentence definition of an applied AI engineer, your goal, and a link to the log folder.",
            "Commit with a clear message and push. Open the repo in a browser and check that everything shows.",
            "Optionally pin the repo on your GitHub profile. Put a weekly reminder in your calendar."
          ],
          "check": [
            {
              "q": "You created the repo on GitHub with a README, then separately ran `git init` locally, added files and tried to push. Git rejected the push. Why?",
              "options": [
                "Public repos accept changes through pull requests, not pushes",
                "GitHub's repo has a README commit your local history lacks",
                "Your local branch has to be named log to match the GitHub repo",
                "GitHub won't accept Markdown files until you add a license"
              ],
              "answer": 1,
              "explain": "Your local repo and GitHub's have unrelated histories. Cloning the GitHub repo first, as the steps say, avoids this; otherwise you'd pull and merge before pushing."
            },
            {
              "q": "Which log entry is most useful to you and to a future reader?",
              "options": [
                "“Good week. Learned a lot about APIs and got all three providers working.”",
                "The finished compare script pasted in full, with a short note that it now runs well",
                "“Gemini failed on an old model name; fixed from the models page. Spend: $0.40.”",
                "A screenshot of the full terminal output, including the keys that were used"
              ],
              "answer": 2,
              "explain": "Specific problems, fixes, learnings and numbers are what make a log useful. Vague summaries say nothing, code belongs in the repo and gets linked, and keys must never appear."
            }
          ]
        }
      ],
      "quiz": [
        {
          "q": "You're stuck on an exercise after five minutes. What's the best next step for learning?",
          "options": [
            "Ask an assistant for the solution and type it out yourself",
            "Skip the exercise for now and return after the course ends",
            "Ask an assistant to rewrite the exercise so that it's easier",
            "Try 15 minutes more, then ask for a code-free hint"
          ],
          "answer": 3,
          "explain": "Productive struggle, then a hint, keeps the learning with you. Copying a solution, even by typing it out, gets a working file and little understanding, and skipping defers the problem."
        },
        {
          "q": "An assistant fixed your bug and the script now works, but you can't explain the change. What do you do?",
          "options": [
            "Have it explained, then restate it in your own words",
            "Keep it, since working code is the goal of the exercise",
            "Revert it and stop using assistants for debugging",
            "Keep it and add a comment that marks it as an AI fix"
          ],
          "answer": 0,
          "explain": "Never keep a line you can't explain. Understanding the fix is the learning; abandoning assistants throws away a powerful tutor."
        },
        {
          "q": "An assistant suggests an SDK method that raises AttributeError in your installed version. What does that tell you?",
          "options": [
            "Your Python install is broken and needs to be set up again",
            "Its knowledge may be out of date, so check the docs",
            "The SDK release has a bug that you should report to its maintainers",
            "Your SDK is too new, so downgrade to match the suggestion"
          ],
          "answer": 1,
          "explain": "Models are trained on older code and can mix up versions. The official docs are the source of truth. Downgrading to match an assistant's memory is backwards."
        },
        {
          "q": "When is it reasonable to let an assistant write code for you during this path?",
          "options": [
            "When the exercise looks hard and you're short on time that week",
            "For any part, since you'll be using assistants at work anyway",
            "For parts that aren't the learning goal, such as boilerplate",
            "After you've read the lesson once and understand the concept"
          ],
          "answer": 2,
          "explain": "Decide what each exercise is for, and write that part yourself. Letting assistants handle incidental code such as boilerplate or a config format is fine; it's how you'll work as an engineer. Reading about a concept isn't the same as practicing it."
        },
        {
          "q": "Which section of the weekly log template is the most valuable record of real skill?",
          "options": [
            "What broke this week and how I fixed it",
            "Hours spent on each course",
            "What I plan to do next week",
            "Links I read and want to keep"
          ],
          "answer": 0,
          "explain": "Debugging records show how you think and become searchable knowledge for later. Hours, plans and links are useful for accountability and reference, but they don't show skill."
        },
        {
          "q": "A test of whether you actually learned an exercise rather than copied it:",
          "options": [
            "The script runs and handles every case without errors",
            "An assistant reviews your code and says it looks good",
            "You finished it in less than the estimated time",
            "You can rebuild it from a blank file alone"
          ],
          "answer": 3,
          "explain": "Working code and fast finishes can both come from copying. Rebuilding from scratch shows the knowledge is yours, and where you get stuck tells you what to study."
        }
      ]
    }
  ],
  "exam": [
    {
      "q": "Which pair of sentences best explains what an applied AI engineer does?",
      "options": [
        "They research new model architectures. They publish papers and benchmarks on the results.",
        "They build product features on foundation models. They make them work with context and evals.",
        "They write prompts for companies. They know which AI tools are popular and what each one does.",
        "They train and deploy machine learning models. They maintain the data pipelines that feed them."
      ],
      "answer": 1,
      "explain": "It says what is built (features on foundation models) and how it's made to work (context and evals, which keep it reliable and affordable). The others describe research engineering, a narrow slice, or ML engineering."
    },
    {
      "q": "A company wants a model that predicts which customers will cancel next month, trained on three years of usage data. Which role is this closest to?",
      "options": [
        "Applied AI engineer",
        "Foundation model researcher",
        "Machine learning engineer",
        "Frontend web engineer"
      ],
      "answer": 2,
      "explain": "Training a predictive model on company data and serving it is ML engineering (a data scientist may do the analysis). An applied AI engineer would build features on top of an existing foundation model."
    },
    {
      "q": "What share of a typical LLM feature's work is the API call itself?",
      "options": [
        "A small part: context, evals and failure handling dominate",
        "Most of it: once the call works, the feature is nearly done",
        "About half: the other half is building the user interface",
        "About a third: the rest is fine-tuning and deploying a model"
      ],
      "answer": 0,
      "explain": "The call is a few lines. Deciding what the model sees, measuring quality, handling bad outputs and controlling cost is the engineering."
    },
    {
      "q": "You start a new course project. Which sequence is right?",
      "options": [
        "`pip install` the SDKs globally, create `.env`, then run the script with `python`",
        "`uv run` the script first, then `uv init` and `uv add` the SDKs once it works",
        "`uv init`, `uv add` the SDKs, commit `.env`, then add `.env` to `.gitignore`",
        "`uv init`, git-ignore `.env`, `uv add` the SDKs, then `uv run --env-file .env app.py`"
      ],
      "answer": 3,
      "explain": "Create the project, ignore secrets before they exist, add dependencies through uv, then run inside the environment with keys loaded. Global pip installs and committing `.env` are the mistakes to avoid."
    },
    {
      "q": "A model costs 4 dollars per million input tokens and 20 per million output tokens. A call uses 100 input and 1,000 output tokens, including thinking. What does it cost?",
      "options": [
        "0.0244 dollars",
        "0.0204 dollars",
        "0.0024 dollars",
        "0.0440 dollars"
      ],
      "answer": 1,
      "explain": "Input: 100 × 4 / 1,000,000 = 0.0004. Output: 1,000 × 20 / 1,000,000 = 0.02. Total 0.0204 dollars."
    },
    {
      "q": "Your three-provider script prints Gemini as far cheaper than its dashboard shows. What did you most likely miss?",
      "options": [
        "Gemini's fixed fee, which is charged on every API call",
        "Free-tier usage, which the dashboard counts twice over",
        "Thought tokens, which Gemini reports separately",
        "Input tokens, which Gemini bills at the higher output rate"
      ],
      "answer": 2,
      "explain": "Gemini reports thought tokens separately from output tokens, and they're billed at the output rate, so you have to add them to the output count. Claude and OpenAI already include thinking in their output count."
    },
    {
      "q": "Which setup actually stops spending at your monthly budget?",
      "options": [
        "An email alert at the budget amount, sent to your phone",
        "A usage dashboard you check every Sunday",
        "A prepaid balance that reloads whenever it runs low",
        "A hard limit at your budget, with auto-reload off"
      ],
      "answer": 3,
      "explain": "Hard limits and exhausted prepaid credit stop requests. Alerts and dashboards only inform you, and uncapped auto-reload keeps buying credit."
    },
    {
      "q": "Your API key appears in a commit that was pushed to a public repository an hour ago. What's the first thing to do?",
      "options": [
        "Revoke the key at the provider and create a new one",
        "Delete the file in a new commit and push it right away",
        "Make the repository private until the key is removed",
        "Email the provider's support about the leak"
      ],
      "answer": 0,
      "explain": "Revoking makes the leaked key useless. Deleting the file leaves it in history, and making the repo private doesn't undo copies that scrapers may already have."
    },
    {
      "q": "Why keep model prices in a single dictionary in your compare script?",
      "options": [
        "The SDKs read the prices from it to work out each call's cost",
        "Prices change, and one place to update keeps every cost report correct",
        "Providers require apps to declare the prices they expect",
        "Looking prices up in a dictionary makes API calls faster"
      ],
      "answer": 1,
      "explain": "Model names and prices change every few months. Keeping them together in one place means one update fixes every cost calculation."
    },
    {
      "q": "You used an assistant heavily on this week's exercises. Which habit best protects your learning?",
      "options": [
        "Save the assistant's best answers so that you can reread them",
        "Accept fixes quickly so there's more time for the next course",
        "Rebuild key exercises from a blank file and study where you get stuck",
        "Ask the assistant whether you have understood the material"
      ],
      "answer": 2,
      "explain": "Rebuilding without help is an honest test of what you know, and the sticking points show what to study next. An assistant's reassurance isn't evidence."
    }
  ]
};
