import type { LessonChapter, LessonCourse, QuizQuestion } from "./types";

/* ------------------------------------------------------------------ */
/* Chapter 1: when fine-tuning is the right answer                     */
/* ------------------------------------------------------------------ */

const c1: LessonChapter = {
  id: "c1",
  title: "When to fine-tune (and when not to)",
  summary: "Climb the decision ladder from prompting to RAG to fine-tuning, and know what changing weights can and cannot fix.",
  topics: [0, 10],
  outcomes: [
    "Decide between prompting, RAG and fine-tuning for a concrete problem, and defend the choice",
    "Explain why fine-tuning teaches form and behaviour well but is a poor way to add facts",
    "Compare managed fine-tuning services with training and serving the model yourself",
  ],
  steps: [
    {
      kind: "lesson",
      title: "The decision ladder",
      minutes: 7,
      body: [
        { p: "When a model gives bad answers, there are three big levers. You can change the **prompt**. You can change the **context** the model sees, usually with retrieval (RAG). Or you can change the **weights**, which is fine-tuning. These levers get more expensive in that order, so you climb them as a ladder: try the cheap one first, and go up only when your evals show you are stuck." },
        { p: "Each rung fixes a different kind of failure. Learn to name the failure before you pick the fix." },
        { h: "Rung 1: prompting" },
        { p: "Prompting fixes failures of **instruction**. The model can do the task, but it does not know exactly what you want. Clear instructions, a few examples, an output schema and structured outputs fix a surprising share of problems. Iterating on a prompt takes minutes, and a prompt is easy to read, review and roll back." },
        { h: "Rung 2: RAG" },
        { p: "RAG fixes failures of **knowledge**. The model reasons fine but does not know your product catalogue, last week's policy change or the customer's contract. You fetch the right documents at query time and put them in the context. Facts stay up to date because you update the index, not the model. And the answer can cite its source." },
        { h: "Rung 3: fine-tuning" },
        { p: "Fine-tuning fixes failures of **behaviour** that prompting cannot pin down reliably. It shines in four situations:" },
        { ul: [
          "**Format**: the output must follow a strict or unusual structure every time, such as a niche query language or a house JSON shape with many rules.",
          "**Style and tone**: the voice must match a brand or a writer, and describing it in a prompt never quite works.",
          "**Rules and edge cases**: dozens of small conventions that are easier to show in examples than to write down.",
          "**Cost and latency**: you teach a small model to do one narrow task as well as a large prompted model, and then serve the small one cheaply and fast.",
        ] },
        { p: "What fine-tuning does **not** do well is add new facts. Training on your documents nudges the model toward their wording, but recall is unreliable, the facts go stale the moment the documents change, and the model cannot tell you where a claim came from. Worse, teaching a model facts it did not know can encourage it to make up confident answers in that domain. For knowledge, use RAG." },
        { h: "A worked example" },
        { p: "You build a support assistant that turns customer emails into tickets with a category, a priority and a short summary. A frontier model with a good prompt gets 94% of categories right on your eval set. Prompting is the right rung for now." },
        { p: "Then the assistant starts answering questions about refund rules, and it invents a 60-day window that does not exist. That is a knowledge failure. Fine-tuning on the policy document is the wrong fix. You add retrieval over the policy pages instead." },
        { p: "Six months later you process two million emails a month and the bill hurts. The task is narrow, stable and well covered by your eval set. Now fine-tuning a small open model on the frontier model's best outputs is a strong option: same quality on this one task, at a fraction of the cost and latency." },
        { tip: "The most common mistake is reaching for fine-tuning before you have an eval set. Without one you cannot tell whether the fine-tune helped, hurt, or just changed which cases fail." },
        { key: "Prompting fixes instructions, RAG fixes knowledge, fine-tuning fixes behaviour and cost; climb the ladder only when your evals say you are stuck." },
      ],
    },
    {
      kind: "lesson",
      title: "What fine-tuning actually changes",
      minutes: 6,
      body: [
        { p: "To reason about fine-tuning, it helps to know where it sits in a model's life. A modern assistant is built in stages. **Pretraining** on a huge text corpus teaches language and broad knowledge: the model learns to predict the next token. **Post-training** then shapes behaviour. It starts with supervised fine-tuning on example conversations, and often continues with preference tuning and reinforcement learning. When you fine-tune, you add one more post-training step on top of someone else's model." },
        { p: "Supervised fine-tuning is simple at its core. You show the model a prompt and a target answer. The training loss measures how unlikely the model found each token of the target. Gradient descent adjusts the weights so the target becomes more likely. Repeat over a few thousand examples and the model's default behaviour shifts toward your examples." },
        { p: "So think of fine-tuning as **reshaping a probability distribution**, not filling a database. It is very good at making some kinds of output more likely: your format, your tone, your labels. It is unreliable at making the model recall a specific fact on demand." },
        { h: "The costs people forget" },
        { ul: [
          "**Data**: you need hundreds to thousands of good examples, and someone has to write, generate or check them.",
          "**Evals**: you need a held-out test set and a harness to compare the fine-tune with the prompted baseline.",
          "**Forgetting**: training hard on a narrow task can degrade other skills. A model tuned only on terse JSON may get worse at friendly chat.",
          "**Maintenance**: when a better base model ships, your fine-tune does not upgrade itself. You retrain, re-evaluate and redeploy.",
          "**Serving**: a fine-tuned open model needs a home, either your GPUs or a provider that hosts custom models.",
        ] },
        { h: "A quick checklist" },
        { p: "Before you fine-tune, you should be able to answer yes to most of these:" },
        { ol: [
          "Do I have an eval set, and does the best prompted model still fail it in a consistent way?",
          "Is the failure about behaviour, format or cost, and not about missing knowledge?",
          "Is the task narrow and stable enough that the training data will still be right in six months?",
          "Can I get at least a few hundred high-quality examples, including the hard cases?",
          "Will the gain pay back the cost of training, serving and retraining?",
        ] },
        { tip: "Fine-tuning and RAG are not rivals. A common strong setup is a small fine-tuned model that has learned to use retrieved context well and to answer in your format, with RAG supplying the facts." },
        { key: "Fine-tuning reshapes what the model is likely to say; it is a tool for behaviour, and it brings data, eval and maintenance costs with it." },
      ],
    },
    {
      kind: "read",
      title: "Is Fine-Tuning Still Valuable?",
      url: "https://hamel.dev/blog/posts/fine_tuning_valuable.html",
      source: "Hamel Husain",
      minutes: 15,
      why: "Read all of it; it is short. Take away why teams without an eval harness wrongly dismiss fine-tuning, and the split he draws: fine-tuning for syntax, style and rules, RAG for facts. Note the two case studies, where a niche query language and a strict response format made fine-tuning worth it.",
      res: 11,
    },
    {
      kind: "read",
      title: "Fine-tuning guide (model optimization)",
      url: "https://developers.openai.com/api/docs/guides/model-optimization",
      source: "OpenAI docs",
      minutes: 30,
      why: "Read it for the eval-first workflow: baseline, prompt changes, then fine-tuning, all measured on held-out examples. That loop applies to any provider. Note the status: OpenAI closed self-serve fine-tuning on 15 December 2026, so nobody can start a new job there. Treat its API details as background, not a platform to build on.",
      res: 9,
    },
    {
      kind: "video",
      title: "State of GPT",
      youtubeId: "bZQun8Y4L2A",
      channel: "Microsoft Developer (Andrej Karpathy)",
      minutes: 43,
      why: "Watch the first 20 minutes: Karpathy walks through pretraining, supervised fine-tuning, reward modelling and RL. It shows where your own fine-tune sits in that pipeline. The rest is about prompting and is optional here.",
    },
    {
      kind: "lesson",
      title: "Managed fine-tuning versus doing it yourself",
      minutes: 6,
      body: [
        { p: "Once you decide to fine-tune, you choose **where**. You can upload data to a managed service, or train and serve an open model yourself." },
        { h: "How managed fine-tuning works" },
        { p: "The flow is similar everywhere. You prepare a JSONL file where each line is one training conversation. You upload it, pick a base model and a few settings, and start a job. The service trains, usually with LoRA under the hood, and gives you back a model id you can call like any other model. Some services also let you download the adapter or the weights." },
        { code: `{"messages": [
  {"role": "system", "content": "Classify the support email."},
  {"role": "user", "content": "My card was charged twice for order 1182."},
  {"role": "assistant", "content": "{\\"category\\": \\"billing\\", \\"priority\\": \\"high\\"}"}
]}`, lang: "json" },
        { p: "The main options in late 2026 fall into two groups." },
        { ul: [
          "**Closed-model platforms.** Google's Vertex AI offers supervised tuning of Gemini models, and also tuning of open models. OpenAI pioneered self-serve fine-tuning of its models, with SFT, DPO and reinforcement fine-tuning, but closed that platform to new jobs on 15 December 2026. You never see the weights, so the tuned model lives and dies with the provider.",
          "**Open-model platforms.** Together AI and Fireworks AI fine-tune open-weight models such as Llama, Qwen or DeepSeek. They offer LoRA and full fine-tuning, and preference tuning; Fireworks also offers reinforcement fine-tuning. They can serve many LoRA adapters on one shared base model, which keeps serving cheap.",
        ] },
        { h: "Trade-offs" },
        { ul: [
          "**Speed to first result**: managed wins. No GPUs, drivers or out-of-memory errors.",
          "**Control**: doing it yourself wins. You choose every hyperparameter, the exact base model and the training method.",
          "**Portability**: open weights or a downloadable adapter can move to any server. A tuned closed model cannot leave its provider.",
          "**Cost**: managed services charge per training token and per inference token. Self-hosting is cheaper only at steady, high volume and if someone can run the GPUs.",
          "**Data governance**: check where your training data goes and how long the provider keeps it.",
        ] },
        { p: "OpenAI's wind-down is a useful lesson in lock-in. Teams with tuned models on its platform must plan for those models to stop working when their base models retire. Keep your **training data, eval set and training recipe** in your own repository, so you can rebuild the fine-tune elsewhere in a day rather than a quarter." },
        { tip: "Whichever route you take, start with the smallest base model that might work. A good fine-tune of a small model is often cheaper and faster than a prompted large one, and if it fails you have learned that quickly." },
        { key: "Managed services trade control and portability for speed; keep your data, evals and recipe so any fine-tune can be rebuilt on another platform." },
      ],
    },
    {
      kind: "read",
      title: "Finetuning Large Language Models",
      url: "https://www.deeplearning.ai/courses/finetuning-large-language-models",
      source: "DeepLearning.AI",
      minutes: 60,
      why: "A one-hour short course from 2023. Do the lessons on why to fine-tune, where it fits in training, and data preparation. The tooling it uses (Lamini) is dated, so skim the hands-on parts; the concepts still hold.",
      res: 8,
    },
    {
      kind: "read",
      title: "AI Engineering, chapters 7–8",
      url: "https://www.oreilly.com/library/view/ai-engineering/9781098166298/",
      source: "Chip Huyen",
      minutes: 360,
      why: "Paid book. Chapter 7 (Finetuning) covers when to fine-tune, memory bottlenecks and parameter-efficient methods; chapter 8 (Dataset Engineering) covers curation, synthesis and data quality. Read chapter 7 now and chapter 8 alongside the next chapter of this course. If you do not have the book, the free resources cover the same ground.",
      res: 4,
    },
  ],
  quiz: [
    {
      q: "Your support bot quotes a refund window that changed last month. The prompt is good and the model follows instructions well. What do you do first?",
      options: [
        "Fine-tune the model on the new refund policy",
        "Switch to a larger model with more world knowledge",
        "Add retrieval over the current policy pages",
        "Lower the temperature so the model guesses less",
      ],
      answer: 2,
      explain: "This is a knowledge failure about a fact that changes, so RAG is the fix: update the index, cite the source. Fine-tuning on the document gives unreliable recall and goes stale again at the next change. A bigger model or lower temperature does not know your new policy either.",
    },
    {
      q: "Which problem is the best fit for fine-tuning rather than prompting or RAG?",
      options: [
        "After many prompt versions, the model still breaks your in-house query language's rules",
        "The model does not know the current prices of the products that your company sells",
        "The model misses one instruction that sits at the end of a very long prompt",
        "Answers need to cite the internal wiki page that each claim came from",
      ],
      answer: 0,
      explain: "A niche syntax with many rules is a behaviour and format problem that examples teach better than instructions, which is fine-tuning's sweet spot. Prices and citations are knowledge problems for RAG, and a buried instruction is a prompting fix.",
    },
    {
      q: "A teammate wants to fine-tune because 'the outputs feel worse lately'. There is no eval set. What is the strongest response?",
      options: [
        "Agree, because fine-tuning almost always beats prompting on quality",
        "Suggest RAG instead, since it is always cheaper than fine-tuning",
        "Fine-tune on a small sample first and see whether it feels better",
        "Build a small eval set from real traffic and measure the baseline",
      ],
      answer: 3,
      explain: "Without evals you cannot tell what is failing or whether any change helped. The eval set tells you which rung of the ladder you need. 'Feels better' after a fine-tune is exactly the trap; RAG is not a universal answer either.",
    },
    {
      q: "Why is fine-tuning described as reshaping a probability distribution rather than adding a database?",
      options: [
        "It wipes the model's stored facts, so that only its behaviour remains",
        "It makes target tokens more likely, without giving reliable recall of facts",
        "It only changes the sampling temperature used when tokens are picked",
        "It stores the training examples in a lookup table inside the adapter",
      ],
      answer: 1,
      explain: "The SFT loss makes your targets more probable, which is great for format and style. Models keep their old facts and absorb some new ones, but recall is unreliable and uncitable. Fine-tuning does not change temperature, and adapters are low-rank weight updates, not lookup tables.",
    },
    {
      q: "You process millions of classification requests a month with a prompted frontier model at 95% accuracy. The task has not changed in a year. What makes fine-tuning attractive here?",
      options: [
        "A small tuned model may match that quality at lower cost and latency",
        "It is certain to raise accuracy well above the current 95% level",
        "A stable task means that you no longer need to keep an eval set",
        "Once trained, a fine-tuned model never has to be trained again",
      ],
      answer: 0,
      explain: "High volume, a narrow stable task and an existing eval set are the classic case for distilling into a small model to cut cost and latency. Higher accuracy is possible but not guaranteed, you still need evals to prove parity, and base model upgrades still mean retraining.",
    },
    {
      q: "You must choose between a managed service that fine-tunes a closed model and an open-weight model you fine-tune with LoRA. Portability matters most to your team. Which choice and why?",
      options: [
        "The closed model, because managed services guarantee the model stays available",
        "Either one, because every service lets you export the fine-tuned weights",
        "The open-weight model, because you keep the weights and can serve them anywhere",
        "The closed model, because its fine-tunes transfer to the next model version automatically",
      ],
      answer: 2,
      explain: "With open weights you own the artifact and can move it to any server. A tuned closed model cannot leave its provider and stops working when the base model retires, as OpenAI's 2026 wind-down showed. Fine-tunes never carry over to a new base model automatically.",
    },
  ],
};

/* ------------------------------------------------------------------ */
/* Chapter 2: data, SFT, LoRA and QLoRA                                */
/* ------------------------------------------------------------------ */

const c2: LessonChapter = {
  id: "c2",
  title: "Data, supervised fine-tuning and LoRA",
  summary: "Build a clean training set, then run supervised fine-tuning with LoRA or QLoRA and tune the few hyperparameters that matter.",
  topics: [1, 2],
  outcomes: [
    "Curate, deduplicate and decontaminate a fine-tuning dataset, including synthetic examples",
    "Explain how LoRA and QLoRA work and why they need so little memory",
    "Run an SFT job with sensible hyperparameters and read the loss curves",
  ],
  steps: [
    {
      kind: "lesson",
      title: "Building a training set",
      minutes: 8,
      body: [
        { p: "The data decides the result of a fine-tune far more than the training code. A few hundred clean, varied, correct examples usually beat tens of thousands of noisy ones. The LIMA paper made this point in 2023: about a thousand carefully curated examples were enough to give a strong base model good assistant behaviour. Your job is curation, not collection." },
        { h: "What one example looks like" },
        { p: "For chat models, each example is a conversation: an optional system message, a user turn and the assistant turn you want the model to learn. Store them as JSONL, one conversation per line. Make the training prompts look like production prompts: same system message, same input shape. A model fine-tuned on clean prompts and then served messy ones behaves unpredictably." },
        { h: "Where examples come from" },
        { ul: [
          "**Real traffic**: logged inputs with outputs that were reviewed or corrected by people. The best source, because it matches production.",
          "**Expert-written**: slow and costly, but ideal for the hard cases and the seed set.",
          "**Synthetic**: a strong model generates inputs, outputs or both. Cheap and fast, but it needs filtering.",
        ] },
        { p: "Synthetic data works best as a pipeline, not a single prompt. Start from real seed examples. Ask a strong model to vary them along axes you care about: topic, length, difficulty, tone, edge cases. Then **filter**: run validators (does the JSON parse, are required fields present), use an LLM judge with a rubric, and spot-check a sample by hand. Throw away anything that fails. Without filtering, you train the model on the generator's mistakes." },
        { h: "Deduplicate" },
        { p: "Duplicates make the model overweight a few examples and inflate your eval scores if they leak across splits. Remove exact duplicates with a hash of the normalised text. Remove near-duplicates too, such as the same email with a different name, using MinHash or embedding similarity with a threshold." },
        { code: `import hashlib, json, random

def norm(text: str) -> str:
    return " ".join(text.lower().split())

seen, rows = set(), []
for line in open("raw.jsonl"):
    ex = json.loads(line)
    user = next(m["content"] for m in ex["messages"] if m["role"] == "user")
    key = hashlib.sha256(norm(user).encode()).hexdigest()
    if key not in seen:
        seen.add(key)
        rows.append(ex)

random.seed(0)
random.shuffle(rows)
cut = int(len(rows) * 0.9)
for name, part in (("train", rows[:cut]), ("val", rows[cut:])):
    with open(f"{name}.jsonl", "w") as f:
        f.writelines(json.dumps(ex) + "\\n" for ex in part)`, lang: "python" },
        { h: "Decontaminate" },
        { p: "Decontamination means making sure nothing from your **test set** appears in your training data. It is easy to break by accident: you generate synthetic data from the same seeds you used to build the eval set, or a near-duplicate ticket sits in both. Then the fine-tune looks great on evals and disappoints in production. Check overlap between train and test with the same exact and near-duplicate methods, and remove the matches from train. Freeze the test set before you generate any training data." },
        { h: "Cover the distribution" },
        { p: "Count your examples by category, length and difficulty. If 80% of your tickets are 'billing', the model will learn to say 'billing'. Add or upsample rare but important cases. Include examples where the right answer is a refusal or 'not enough information', or the model will never learn to give one." },
        { tip: "Read 50 random training examples yourself before you train. Almost every team that does this finds wrong labels, broken formatting or a systematic quirk from the synthetic generator." },
        { key: "Fine-tuning data should be clean, varied, deduplicated and kept apart from the test set; quality beats quantity." },
      ],
    },
    {
      kind: "lesson",
      title: "Supervised fine-tuning, step by step",
      minutes: 7,
      body: [
        { p: "Supervised fine-tuning (SFT) trains the model to produce your target answers. Under the hood it is the same next-token prediction used in pretraining, applied to your examples." },
        { h: "The chat template" },
        { p: "Each model family formats conversations with its own special tokens that mark where system, user and assistant turns begin and end. This is the **chat template**, stored with the tokenizer. Training libraries apply it for you. Use the same template at training and at serving time. A mismatch is one of the most common reasons a fine-tune that looked fine in training produces garbage in production." },
        { h: "What the loss sees" },
        { p: "Usually you compute the loss only on the **assistant** tokens. The model should learn to write answers, not to predict the user's email. Most trainers can mask the prompt tokens for you." },
        { h: "A minimal run" },
        { p: "Hugging Face's TRL library is the standard open-source toolkit. The code below fine-tunes a small Qwen model with a LoRA adapter on a JSONL file of conversations. Unsloth wraps the same ideas with faster kernels and lower memory use, which matters on free Colab or Kaggle GPUs." },
        { code: `from datasets import load_dataset
from peft import LoraConfig
from trl import SFTConfig, SFTTrainer

data = load_dataset("json", data_files={"train": "train.jsonl", "val": "val.jsonl"})

trainer = SFTTrainer(
    model="Qwen/Qwen3-0.6B",
    train_dataset=data["train"],
    eval_dataset=data["val"],
    peft_config=LoraConfig(r=16, lora_alpha=32, target_modules="all-linear", task_type="CAUSAL_LM"),
    args=SFTConfig(
        output_dir="ticket-sft",
        num_train_epochs=2,
        learning_rate=2e-4,
        per_device_train_batch_size=4,
        gradient_accumulation_steps=4,
        eval_strategy="steps",
        eval_steps=50,
    ),
)
trainer.train()
trainer.save_model("ticket-sft/adapter")`, lang: "python" },
        { h: "Reading the curves" },
        { p: "Watch two numbers: **training loss** and **validation loss**. Both should fall at first. If training loss keeps falling while validation loss flattens and then rises, the model is memorising your examples. That is overfitting. Stop earlier, use fewer epochs or add more varied data. If both stay high, the learning rate may be too low, the data inconsistent, or the task too hard for the model size." },
        { p: "Loss is only a proxy. The real test is your eval harness: run the fine-tuned model and the prompted baseline on the same held-out set, with the same scoring, and compare. Look at the failures, not just the average." },
        { tip: "A training loss that drops close to zero is rarely good news. It usually means the model has memorised a small dataset and will generalise poorly. Check validation loss and real evals before you celebrate." },
        { key: "SFT is next-token training on your target answers: get the chat template right, mask the prompt, watch validation loss, and judge the result with your evals." },
      ],
    },
    {
      kind: "lesson",
      title: "LoRA and QLoRA",
      minutes: 7,
      body: [
        { p: "Full fine-tuning updates every weight in the model. For an 8-billion-parameter model with the usual Adam optimizer in mixed precision, the weights, gradients and optimizer states take roughly 16 bytes per parameter. That is around 128 GB before activations: several large GPUs. Most teams cannot afford that, and do not need it." },
        { h: "The LoRA idea" },
        { p: "LoRA, short for low-rank adaptation, starts from an observation: the change that fine-tuning makes to a weight matrix can be approximated well by a matrix of low rank. So instead of updating a big matrix `W`, LoRA **freezes** `W` and learns two thin matrices, `A` and `B`, whose product is the update. The layer now computes its output from `W` plus a scaled `B·A`." },
        { p: "Take a 4096 by 4096 weight matrix: about 16.8 million numbers. With rank 16, `A` is 16 by 4096 and `B` is 4096 by 16, together about 131 thousand numbers. That is under 1% of the original. Apply LoRA to every linear layer of an 8B Llama-style model at rank 16 and you train roughly 40 million parameters, about half a percent of the model. The saved adapter is tens of megabytes, not gigabytes." },
        { code: `d, k, r = 4096, 4096, 16
full = d * k                 # 16,777,216
lora = r * (d + k)           # 131,072
print(f"{lora / full:.2%}")  # 0.78%`, lang: "python" },
        { p: "Because the base weights are frozen, you need no gradients or optimizer state for them. An 8B model in 16-bit takes about 16 GB for weights, plus a small amount for the adapter and activations." },
        { p: "`B` starts at zero, so training starts from exactly the base model's behaviour. Two settings control the adapter: the **rank** `r`, which sets its capacity, and **alpha**, which scales the update. A common default is alpha equal to r or twice r." },
        { h: "QLoRA: squeeze the frozen part" },
        { p: "QLoRA goes one step further. The frozen base weights are stored in **4-bit** precision, using a data type called NF4, and are de-quantized on the fly during the forward pass. The LoRA adapter still trains in 16-bit. This cuts the base model's memory by roughly 75%, so an 8B model fits on a single 16 GB GPU, including a free Colab or Kaggle GPU. The cost is slower steps and a small quality loss, which modern tooling mostly recovers." },
        { h: "After training" },
        { p: "You have two options. Keep the adapter separate and load it on top of the base model at serving time; one server can then host many adapters for different tasks. Or **merge** the adapter into the base weights to get a normal standalone model, which you can then quantize and export, for example to GGUF for Ollama." },
        { tip: "If you trained with QLoRA, merge into the 16-bit base model, not into the 4-bit one, and then quantize the merged model for serving. Merging into already-quantized weights loses precision." },
        { key: "LoRA freezes the model and trains a tiny low-rank update; QLoRA also stores the frozen weights in 4-bit, so a single consumer GPU can fine-tune an 8B model." },
      ],
    },
    {
      kind: "video",
      title: "What is Low-Rank Adaptation (LoRA), explained by the inventor",
      youtubeId: "DhRoTONcyZE",
      channel: "Edward Hu",
      minutes: 8,
      why: "Edward Hu, LoRA's lead author, explains in eight minutes why it was invented and why the low-rank update works. Watch it all.",
    },
    {
      kind: "lesson",
      title: "The hyperparameters that matter",
      minutes: 6,
      body: [
        { p: "Training scripts expose dozens of settings. Only a handful decide whether your run works. Change one at a time and compare on your eval set." },
        { h: "Learning rate: the big one" },
        { p: "The learning rate sets how far each update moves the weights. Too high and the loss spikes or the model forgets how to write; too low and nothing changes. LoRA wants a much higher learning rate than full fine-tuning. A 2025 study from Thinking Machines Lab, 'LoRA Without Regret', found the best LoRA learning rate was consistently about ten times the best full fine-tuning rate. A starting point around `2e-4` for LoRA is common; full fine-tuning typically uses rates around ten times smaller." },
        { h: "Epochs" },
        { p: "One epoch is one pass over the training set. One to three epochs is the usual range. More passes on a small dataset lead to memorisation. Watch validation loss and stop when it stops improving." },
        { h: "Rank, alpha and target modules" },
        { p: "Rank sets the adapter's capacity. Ranks of 8 to 64 cover most narrow tasks. The same study found that applying LoRA to **all** linear layers, including the large MLP layers, matters more than raising the rank. Attention-only LoRA did noticeably worse. It also found LoRA matches full fine-tuning on small and medium datasets, but falls behind once the dataset holds more information than the adapter can store. If you have a very large dataset and LoRA plateaus, try a higher rank." },
        { h: "Batch size and gradient accumulation" },
        { p: "The effective batch size is the per-device batch times the gradient accumulation steps times the number of GPUs. If memory is tight, use a small per-device batch and accumulate gradients over several steps to get the same effective batch. Very large batches hurt LoRA more than full fine-tuning, so moderate batches are a safe default." },
        { h: "Sequence length" },
        { p: "Set the maximum sequence length to cover your longest real examples. Anything longer is cut off, often removing the answer you wanted to teach. Longer sequences use more memory, so check the length distribution of your data first." },
        { h: "A sensible first run" },
        { ul: [
          "LoRA on all linear layers, rank 16, alpha 16 or 32",
          "Learning rate about 2e-4 with a short warm-up and a decaying schedule",
          "1 to 3 epochs, with validation loss checked every few dozen steps",
          "Effective batch size around 16, through gradient accumulation if needed",
        ] },
        { tip: "If LoRA does not help, full fine-tuning rarely rescues you. Look at the data and the eval first: inconsistent labels or a test set that does not match the training distribution are far more common culprits than too few trainable parameters." },
        { key: "Get the learning rate right, apply LoRA to all layers, train for few epochs, and judge every change on your eval set." },
      ],
    },
    {
      kind: "read",
      title: "Fine-tuning LLMs Guide and LoRA Hyperparameters Guide",
      url: "https://unsloth.ai/docs/get-started/fine-tuning-llms-guide",
      source: "Unsloth",
      minutes: 45,
      why: "Your practical companion for the course project. Read the sections on choosing a model, LoRA versus QLoRA, dataset format, the hyperparameters guide (rank, alpha, learning rate, epochs) and how to spot overfitting. Then skim how to save to GGUF for Ollama or export for vLLM; you will need that in chapters 5 and 6.",
      res: 12,
    },
    {
      kind: "read",
      title: "LoRA Without Regret",
      url: "https://thinkingmachines.ai/blog/lora/",
      source: "Thinking Machines Lab (John Schulman et al.)",
      minutes: 45,
      why: "Read the introduction and the main findings: apply LoRA to all layers, especially MLP layers; use about 10x the full fine-tuning learning rate; LoRA matches full fine-tuning until the dataset exceeds the adapter's capacity; and even rank 1 works for RL. Skim the derivations unless you want the depth.",
      res: 13,
    },
    {
      kind: "video",
      title: "LoRA & QLoRA Fine-tuning Explained In-Depth",
      youtubeId: "t1caDsMzWBk",
      channel: "Mark Hennings (Entry Point AI)",
      minutes: 15,
      why: "A clear visual walk-through of how the adapter matrices, rank and alpha work, and what QLoRA adds. Watch it if the LoRA lesson felt abstract.",
    },
    {
      kind: "read",
      title: "Unsloth docs and notebooks",
      url: "https://unsloth.ai/docs",
      source: "Unsloth",
      minutes: 180,
      why: "Pick one free Colab notebook for a small model (1–8B) close to your project and run it end to end: load in 4-bit, attach LoRA, train on the sample data, test, save. Then swap in your own JSONL. Skip the model-specific pages you do not need.",
      res: 2,
    },
    {
      kind: "read",
      title: "Hugging Face LLM Course, fine-tuning chapters",
      url: "https://huggingface.co/learn/llm-course",
      source: "Hugging Face",
      minutes: 300,
      why: "Do chapter 11 (Supervised Fine-Tuning): chat templates, SFT with TRL, LoRA and evaluation. Chapter 3 is the classic fine-tuning of a small classifier and is optional. Chapter 12 (Open R1, GRPO) belongs with the next chapter of this course.",
      res: 0,
    },
    {
      kind: "read",
      title: "smol course",
      url: "https://github.com/huggingface/smol-course",
      source: "Hugging Face",
      minutes: 240,
      why: "Optional, for depth: a hands-on course built on small models that run on modest hardware. Do unit 1 (instruction tuning) now and unit 3 (preference alignment) with the next chapter. Skip the vision unit for this course.",
      res: 1,
    },
    {
      kind: "read",
      title: "LLM Course",
      url: "https://github.com/mlabonne/llm-course",
      source: "Maxime Labonne",
      minutes: 120,
      why: "Optional, for depth: a roadmap with notebooks. In 'The LLM Scientist', read the sections on post-training datasets, supervised fine-tuning and quantization, and keep the QLoRA and Unsloth notebooks as references. The merging notebooks are a fun extra, not required.",
      res: 3,
    },
  ],
  quiz: [
    {
      q: "Your fine-tuned ticket classifier scores 98% on your test set but about 85% in production. Which data problem do you suspect first?",
      options: [
        "The learning rate was too low for the model to learn the task",
        "The LoRA rank was too small to separate all the ticket categories",
        "The model was trained for too few epochs on the training set",
        "Test examples, or near-duplicates of them, leaked into training",
      ],
      answer: 3,
      explain: "A big gap between offline scores and production is the signature of contamination: the test set no longer measures generalisation. Too low a learning rate, rank or epoch count would hurt the test score too, not only production.",
    },
    {
      q: "You generate 20,000 synthetic training examples with a frontier model and train on all of them. The fine-tune repeats the generator's odd phrasings and some of its errors. What step was missing?",
      options: [
        "Training for more epochs so that the model sees past the noise",
        "Filtering the examples with validators, a judge and spot checks",
        "Raising the LoRA rank so the model has room to learn the correct answers",
        "Using a higher temperature when generating, to get more data",
      ],
      answer: 1,
      explain: "Synthetic data needs a filter stage, or the student learns the generator's mistakes. More epochs or rank make it memorise the noise better. Higher temperature adds variety but also more errors, without removing any.",
    },
    {
      q: "Why does LoRA need so much less GPU memory than full fine-tuning?",
      options: [
        "The frozen base weights are stored in 4-bit instead of 16-bit",
        "It reaches the same quality with far fewer training examples",
        "Some of the model's layers are removed while training runs",
        "Gradients and optimizer states are kept only for the small adapter",
      ],
      answer: 3,
      explain: "Most of full fine-tuning's memory goes on gradients and Adam states for every parameter. LoRA only needs them for the tiny adapter. Storing weights in 4-bit is what QLoRA adds on top; LoRA itself uses the same data and keeps all layers.",
    },
    {
      q: "You have one 16 GB GPU and want to fine-tune an 8B model. Which approach fits?",
      options: [
        "QLoRA: base weights in 4-bit, a 16-bit LoRA adapter on top",
        "Full fine-tuning in 16-bit with the Adam optimizer and short sequences",
        "LoRA with the base model in 16-bit and long sequences",
        "Nothing: it takes at least two GPUs to train an 8B model",
      ],
      answer: 0,
      explain: "With 4-bit base weights the 8B model takes roughly 5 GB, leaving room for the adapter and activations. 16-bit weights alone take about 16 GB, so plain LoRA does not fit, and full fine-tuning needs over 100 GB.",
    },
    {
      q: "Training loss keeps dropping toward zero, but validation loss bottomed out at epoch 1 and has risen since. What do you do?",
      options: [
        "Keep training, because the validation loss will come back down",
        "Raise the learning rate so that the model escapes the plateau",
        "Go back to the epoch-1 checkpoint and look for more varied data",
        "Increase the LoRA rank so that the adapter has room to learn more",
      ],
      answer: 2,
      explain: "Training loss falling while validation loss rises is overfitting: the model is memorising. Use the best validation checkpoint and fewer epochs. A higher rank adds capacity to memorise, and a higher learning rate does not fix memorisation.",
    },
    {
      q: "You switch a run from full fine-tuning to LoRA and keep the same learning rate of 2e-5. The model barely changes. What is the most likely fix?",
      options: [
        "Lower the learning rate further to keep training stable",
        "Raise the learning rate to roughly ten times that value",
        "Apply LoRA to the attention layers only, not the MLPs",
        "Use a much larger batch size to get smoother gradients",
      ],
      answer: 1,
      explain: "LoRA's best learning rate is consistently about ten times higher than full fine-tuning's, so 2e-5 is too timid. Attention-only LoRA performs worse than all-layer LoRA, and very large batches hurt LoRA more than full fine-tuning.",
    },
    {
      q: "Your fine-tuned model works in the training notebook but produces rambling text with stray tokens behind your serving stack. What do you check first?",
      options: [
        "Whether the LoRA rank was high enough for this kind of task",
        "Whether the training set had enough examples to learn from",
        "Whether the server applies the same chat template as training",
        "Whether you trained with QLoRA instead of 16-bit LoRA",
      ],
      answer: 2,
      explain: "It works in one place and breaks in another, so the difference lies between the two environments, and a chat template mismatch is the classic cause. Rank, data size or QLoRA would show up in the notebook too.",
    },
  ],
};

/* ------------------------------------------------------------------ */
/* Chapter 3: preference tuning, RL and distillation                   */
/* ------------------------------------------------------------------ */

const c3: LessonChapter = {
  id: "c3",
  title: "Beyond SFT: preference tuning, RL and distillation",
  summary: "Learn when to tune on preferences (DPO), when to train against a grader (GRPO), and how to distil a large teacher into a small student.",
  topics: [3, 4],
  outcomes: [
    "Explain how DPO learns from chosen and rejected pairs, and when it beats SFT",
    "Explain how reinforcement fine-tuning with GRPO and graders works, and its main risk",
    "Plan a distillation project from a frontier teacher to a small open student",
  ],
  steps: [
    {
      kind: "lesson",
      title: "Preference tuning with DPO",
      minutes: 7,
      body: [
        { p: "SFT needs the ideal answer for every example. For many tasks, writing the ideal answer is hard, but **judging** between two answers is easy. Is reply A or reply B more helpful, more concise, closer to our tone? Preference tuning learns from exactly that kind of signal." },
        { h: "From RLHF to DPO" },
        { p: "The original recipe, RLHF, had three stages. Collect human preferences between pairs of outputs. Train a separate **reward model** to predict them. Then use reinforcement learning, usually PPO, to make the language model score well on that reward model. It works, but it is complex, unstable and memory-hungry." },
        { p: "**Direct Preference Optimization** (DPO), introduced in 2023, removes the reward model and the RL loop. Each training example is a triple: a prompt, a **chosen** answer and a **rejected** answer. The loss compares how likely the model finds each answer, relative to a frozen copy of the starting model called the **reference model**. Training pushes the chosen answer's likelihood up and the rejected answer's down, relative to the reference. A setting called **beta** controls how far the model may drift from the reference: a higher beta keeps it closer." },
        { code: `{"prompt": "Summarise this ticket: ...",
 "chosen": "Customer was double-charged for order 1182; wants a refund.",
 "rejected": "The customer has written in regarding an issue that they are experiencing with a charge that appeared on their account..."}`, lang: "json" },
        { h: "When DPO helps" },
        { ul: [
          "**Style and quality preferences** that are easy to compare but hard to specify: concise over verbose, warm over stiff.",
          "**Fixing specific bad habits** after SFT: you have examples of the model doing the wrong thing, so they become the rejected answers.",
          "**Using feedback you already collect**: thumbs up and down, or edits people make to model drafts, give natural chosen and rejected pairs.",
        ] },
        { p: "The usual order is SFT first, to teach the task and format, then DPO, to polish preferences. DPO on a model that cannot do the task yet has little to work with." },
        { code: `from trl import DPOConfig, DPOTrainer

trainer = DPOTrainer(
    model=sft_model,               # start from your SFT checkpoint
    args=DPOConfig(output_dir="dpo", beta=0.1, learning_rate=5e-6),
    train_dataset=pairs,           # columns: prompt, chosen, rejected
    processing_class=tokenizer,
)
trainer.train()`, lang: "python" },
        { p: "Related methods exist, such as ORPO, which folds SFT and preference learning into one stage, and KTO, which learns from single answers labelled good or bad instead of pairs. The intuition is the same." },
        { tip: "Make the chosen and rejected answers differ in the property you care about, and as little as possible otherwise. If chosen answers are also always shorter, the model learns 'be short', whatever you meant to teach." },
        { key: "DPO learns from pairs of better and worse answers without a reward model; use it after SFT when judging is easier than writing the ideal answer." },
      ],
    },
    {
      kind: "lesson",
      title: "Reinforcement fine-tuning: GRPO and graders",
      minutes: 7,
      body: [
        { p: "Some tasks have answers you can **check** automatically: a maths result, code that must pass tests, a SQL query whose result you can compare, JSON that must match a schema. For these you do not need ideal answers or preference pairs. You need prompts and a **grader**. Reinforcement fine-tuning lets the model try, scores the attempts, and reinforces what worked." },
        { h: "How GRPO works" },
        { p: "**GRPO**, Group Relative Policy Optimization, was introduced by DeepSeek in its DeepSeekMath work and made famous by DeepSeek-R1. For each prompt:" },
        { ol: [
          "The model samples a **group** of answers, say eight.",
          "The grader scores each one.",
          "Each answer's **advantage** is its score minus the group's average, divided by the group's spread. Better-than-average answers get a positive advantage.",
          "Training makes positive-advantage answers more likely and negative ones less likely. A penalty can keep the model close to its starting point.",
        ] },
        { p: "The group average acts as the baseline, so GRPO needs no separate value model, unlike PPO. That saves a lot of memory and makes it practical for small teams." },
        { h: "Graders" },
        { p: "The grader is the whole game. A reward function takes the model's completions and returns a score for each." },
        { code: `import json

def valid_ticket(completions, **kwargs) -> list[float]:
    scores = []
    for text in completions:
        try:
            ticket = json.loads(text)
            ok = ticket.get("category") in {"billing", "bug", "account", "other"}
            scores.append(1.0 if ok else 0.3)
        except json.JSONDecodeError:
            scores.append(0.0)
    return scores`, lang: "python" },
        { p: "You can combine programmatic checks like this with a model-based grader: an LLM judge that scores against a rubric. Programmatic graders are cheap and hard to fool. LLM graders cover fuzzy qualities, but they can be fooled." },
        { h: "When RL fine-tuning fits" },
        { ul: [
          "The answer can be verified, by code or by a reliable judge.",
          "The model already gets it right **some** of the time. If every sample in a group scores zero, every advantage is zero and the model learns nothing.",
          "You care about reasoning or multi-step behaviour that is hard to demonstrate with single target answers.",
        ] },
        { p: "The main risk is **reward hacking**: the model finds a way to score well without doing the task. It learns to pad answers if the judge likes length, or to special-case the tests. Read samples throughout training, and keep a separate eval that the grader never sees." },
        { tip: "Start with SFT to get the format right, and then use RL to sharpen correctness. RL from a model that cannot yet produce the format wastes most of its samples on zero rewards." },
        { key: "Reinforcement fine-tuning with GRPO learns from a grader instead of target answers; it works when answers are checkable and the model already succeeds sometimes, and the grader must be hard to game." },
      ],
    },
    {
      kind: "video",
      title: "Reinforcement Learning with GRPO, Clearly Explained",
      youtubeId: "4XqexiQSx_Y",
      channel: "StatQuest with Josh Starmer",
      minutes: 27,
      why: "A step-by-step walk-through of GRPO: sampling a group, computing relative advantages and updating the model. Watch it all if the lesson's steps felt abstract.",
    },
    {
      kind: "lesson",
      title: "Distillation: big teacher, small student",
      minutes: 7,
      body: [
        { p: "Distillation transfers a skill from a large **teacher** model to a smaller **student**. The idea is older than LLMs; Hinton and colleagues named it 'knowledge distillation' in 2015. For applied work it is often the most useful kind of fine-tuning: you prompt a frontier model until it does your task well, then teach a small open model to do the same, and serve the small one." },
        { h: "Two flavours" },
        { ul: [
          "**Output distillation (black box)**: the teacher writes answers for many inputs, and you run SFT on the student with those answers as targets. You need only the teacher's text, so it works with any API model. This is how most teams do it.",
          "**Logit distillation (white box)**: the student learns to match the teacher's full probability distribution over the next token, not just the chosen token. This carries more information per example, but needs access to the teacher's logits and usually a shared tokenizer, so it is mostly used between open models of one family.",
        ] },
        { p: "Reasoning skills can be distilled too. DeepSeek released small Qwen- and Llama-based models trained by SFT on reasoning traces written by DeepSeek-R1. Newer **on-policy distillation** lets the student generate answers and has the teacher score each token, which combines ideas from distillation and RL." },
        { h: "A worked plan" },
        { p: "Your support assistant uses a frontier model to turn emails into tickets. You want a 4B open model to do it instead." },
        { ol: [
          "**Freeze the eval set**: 500 real emails with reviewed labels, never used for training.",
          "**Collect inputs**: 10,000 other real emails, deduplicated, covering every category.",
          "**Generate**: run the teacher with your best prompt. Ask it for the final JSON only, in exactly the format the student must produce.",
          "**Filter**: drop outputs that fail schema checks or disagree with a second teacher run. Hand-check a sample.",
          "**Train**: SFT with LoRA on the student, using a short system prompt; the student does not need the teacher's long instructions.",
          "**Compare**: student versus prompted teacher on the frozen eval set, on quality, latency and cost per thousand requests.",
        ] },
        { h: "Limits" },
        { ul: [
          "The student rarely beats the teacher on the task, and it will be worse at everything outside the task.",
          "The student copies the teacher's mistakes, so filtering matters.",
          "Some providers' terms restrict using their outputs to train other models. Check the terms of the teacher you use.",
        ] },
        { tip: "Distil the task, not the prompt. The student should see the short production input and the final answer, not the teacher's long instructions and examples. That shorter input is a big part of the cost saving." },
        { key: "Distillation trains a small student on a large teacher's filtered outputs, buying most of the teacher's quality on one task at a fraction of the cost." },
      ],
    },
    {
      kind: "video",
      title: "Knowledge Distillation: How LLMs train each other",
      youtubeId: "jrJKRYAdh7I",
      channel: "Julia Turc",
      minutes: 16,
      why: "A 16-minute explanation of how one model teaches another. As you watch, ask which parts need the teacher's probabilities (white box) and which need only its text (black box).",
    },
    {
      kind: "read",
      title: "Post-training of LLMs",
      url: "https://www.deeplearning.ai/courses/post-training-of-llms",
      source: "DeepLearning.AI",
      minutes: 120,
      why: "Do the whole short course. It puts SFT, DPO and online RL side by side, with small runnable examples of each. Focus on the lessons about when to use each method and what data each needs.",
      res: 5,
    },
    {
      kind: "read",
      title: "Ahead of AI",
      url: "https://magazine.sebastianraschka.com/",
      source: "Sebastian Raschka",
      minutes: 30,
      why: "Optional, for depth: clear write-ups of new training methods. Search the archive for his articles on DPO, reasoning models and RL post-training, and read one. Subscribe if you want to keep up after the course.",
      res: 10,
    },
  ],
  quiz: [
    {
      q: "Your SFT model gives correct but long-winded answers. Your app logs which of two drafts users picked, and users favour the shorter, warmer one. Which method fits next?",
      options: [
        "DPO, with the picked draft as chosen and the other as rejected",
        "More epochs of SFT on the same data that you used the first time",
        "GRPO, with a reward of 1 for every answer that the model gives",
        "Logit distillation from a larger model in the same model family",
      ],
      answer: 0,
      explain: "You already have preference pairs, and the target is a style preference that is easy to compare but hard to write. That is DPO's case. More SFT repeats the current behaviour, a constant reward gives no learning signal, and distillation does not use your preference data.",
    },
    {
      q: "In GRPO, you sample eight answers per prompt. For a set of hard prompts, all eight answers always score zero. What happens?",
      options: [
        "The model learns quickly, because it sees many mistakes at once",
        "Training stops, because the group's spread causes a division error",
        "The KL penalty takes over and pushes the model to correct answers",
        "Nothing is learned, because every advantage in the group is zero",
      ],
      answer: 3,
      explain: "GRPO's signal comes from differences within a group. If all scores are equal, every advantage is zero. That is why RL fine-tuning needs a model that sometimes succeeds, often after SFT. Implementations guard against dividing by a zero spread, and the KL penalty only keeps the model near its start.",
    },
    {
      q: "During RL fine-tuning with an LLM judge as grader, rewards climb steadily, but your held-out eval shows no gain and answers keep getting longer. What is going on?",
      options: [
        "The learning rate is too low to change the answers",
        "Reward hacking: the model learned that the judge favours length",
        "The model is underfitting and needs more steps",
        "DPO would have caused the same problem, so the method does not matter",
      ],
      answer: 1,
      explain: "Rising reward with flat real quality and a clear drift (length) is the signature of the model exploiting the grader. Fix the grader or add penalties, and keep a separate eval. A low learning rate would not raise rewards, and more steps make hacking worse.",
    },
    {
      q: "Why does GRPO use less memory than PPO-style RLHF?",
      options: [
        "The group's average score replaces a separate value model",
        "The policy is trained in 4-bit instead of 16-bit precision",
        "It updates the model without having to compute gradients",
        "It needs no grader, so no scores have to be kept in memory",
      ],
      answer: 0,
      explain: "PPO trains a value model roughly the size of the policy; GRPO replaces it with the group's mean reward. GRPO still computes gradients and still needs a grader, and precision is a separate choice.",
    },
    {
      q: "You want to distil a frontier API model into a 3B open model for ticket extraction. You can only get the teacher's text outputs. Which approach do you use?",
      options: [
        "Match the student to the teacher's full token distributions",
        "Run DPO with the teacher's answers as the rejected examples",
        "Run SFT on the student with filtered teacher answers as targets",
        "Merge the teacher's weights into the student before training",
      ],
      answer: 2,
      explain: "With text only, black-box output distillation via SFT is the path. Logit distillation needs the teacher's probabilities, which an API rarely gives in full, and usually a shared tokenizer. Treating teacher answers as rejected teaches the opposite, and you cannot merge weights you do not have.",
    },
    {
      q: "Your distilled student matches the teacher on your eval set but fails on emails in Spanish, which appear in 5% of traffic. What went wrong?",
      options: [
        "A 3B student is too small to ever handle more than one language",
        "Distillation always removes a model's multilingual ability",
        "The teacher's temperature was too low while it wrote the answers",
        "The distillation inputs and the eval set left out Spanish emails",
      ],
      answer: 3,
      explain: "The student learns only what the training inputs show it, and the eval set missed it too. Sample distillation inputs (and evals) from real traffic, including the minority cases. Small models can handle several languages if the data covers them.",
    },
  ],
};

/* ------------------------------------------------------------------ */
/* Chapter 4: embeddings and rerankers                                 */
/* ------------------------------------------------------------------ */

const c4: LessonChapter = {
  id: "c4",
  title: "Fine-tuning embedding models and rerankers",
  summary: "Improve retrieval for your domain by fine-tuning a small embedding model or reranker, and prove the lift with recall@k.",
  topics: [5],
  outcomes: [
    "Explain how bi-encoders and cross-encoders differ and where each sits in a RAG pipeline",
    "Build query–passage training pairs, including hard negatives, from your own corpus",
    "Fine-tune an embedding model and measure recall@k without leaking test data",
  ],
  steps: [
    {
      kind: "lesson",
      title: "Why retrieval models need domain tuning",
      minutes: 7,
      body: [
        { p: "In a RAG system, the generator can only be as good as the passages it receives. If retrieval misses the right chunk, no prompt can save the answer. Retrieval is often the cheapest place to fine-tune: embedding models are small, train in minutes on one GPU, and give a measurable lift." },
        { h: "Two kinds of retrieval model" },
        { ul: [
          "**Bi-encoder (embedding model)**: embeds the query and each passage separately into vectors. You embed the corpus once, store the vectors, and compare a new query to all of them with cosine similarity. Fast enough for millions of passages.",
          "**Cross-encoder (reranker)**: reads the query and one passage together and outputs a relevance score. Much more accurate, because it can compare words directly, but far too slow to run against the whole corpus. You use it to re-order the top 20 to 100 results from the bi-encoder.",
        ] },
        { h: "Where general models fall short" },
        { p: "General embedding models are trained on web data. In a specialised domain they struggle in predictable ways. They do not know that 'MI' means myocardial infarction in your clinical notes, or that two of your product codes are related. They may also rank a passage that shares words with the query above one that actually answers it. Fine-tuning teaches the model what 'relevant' means in your corpus." },
        { h: "How embedding models learn" },
        { p: "Embedding models are trained with **contrastive learning**. Each training example is a query and a passage that answers it, called a positive. The loss pulls the query's vector toward its positive and pushes it away from negatives. The most common loss, called **Multiple Negatives Ranking Loss** in sentence-transformers, uses the other passages in the same batch as negatives for free. So larger batches give more negatives and usually better results." },
        { p: "**Hard negatives** make training much more effective. A hard negative is a passage that looks relevant but is not: same topic, overlapping words, wrong answer. Random negatives are too easy to teach much. You can mine hard negatives by retrieving with the base model and taking high-ranked passages that are not the labelled positive, after checking they are truly not relevant." },
        { h: "Getting training pairs" },
        { ul: [
          "**Real queries with clicks or citations**: the best source if you have search logs.",
          "**Synthetic queries**: ask an LLM to write two or three realistic questions that each chunk answers. Cheap, and it works well, but filter out questions copied word for word from the chunk, which are too easy.",
          "**Existing Q&A**: FAQs, support tickets linked to help articles.",
        ] },
        { p: "A few thousand good pairs are often enough to see a clear lift on a narrow corpus." },
        { tip: "Split train and test **by document**, not by query. If one synthetic question from a chunk is in train and another from the same chunk is in test, the model has already seen that chunk as a positive and your recall numbers will be inflated." },
        { key: "Fine-tune the embedding model when retrieval misses domain meaning; contrastive training on query–passage pairs with hard negatives teaches it what relevant means in your corpus." },
      ],
    },
    {
      kind: "lesson",
      title: "Training and measuring an embedding model",
      minutes: 6,
      body: [
        { p: "The sentence-transformers library is the standard tool. You start from a small open embedding model, give it pairs, pick a loss, and train. On a few thousand pairs this takes minutes on a single GPU." },
        { code: `from datasets import load_dataset
from sentence_transformers import (
    SentenceTransformer, SentenceTransformerTrainer, SentenceTransformerTrainingArguments,
)
from sentence_transformers.sentence_transformer.losses import MultipleNegativesRankingLoss
from sentence_transformers.sentence_transformer.training_args import BatchSamplers

model = SentenceTransformer("BAAI/bge-small-en-v1.5")
pairs = load_dataset("json", data_files="train_pairs.jsonl", split="train")  # columns: anchor, positive

trainer = SentenceTransformerTrainer(
    model=model,
    train_dataset=pairs,
    loss=MultipleNegativesRankingLoss(model),
    args=SentenceTransformerTrainingArguments(
        output_dir="emb-ft",
        num_train_epochs=1,
        per_device_train_batch_size=64,
        learning_rate=2e-5,
        batch_sampler=BatchSamplers.NO_DUPLICATES,
    ),
)
trainer.train()`, lang: "python" },
        { p: "The `NO_DUPLICATES` sampler stops the same passage from appearing twice in a batch, where it would be counted as its own negative." },
        { h: "Measuring the lift" },
        { p: "Use retrieval metrics on held-out queries. **Recall@5** is the share of test queries whose correct passage appears in the top five results. **MRR** rewards putting it near the top. Measure the base model and the fine-tuned model on the same test queries and the same corpus. sentence-transformers has an `InformationRetrievalEvaluator` that computes these for you." },
        { p: "Then check the end-to-end effect: run your RAG eval with the new retriever. Better recall usually means better answers, but confirm it." },
        { p: "Say your test set has 200 questions. The base model puts the right chunk in the top five for 136 of them, so recall@5 is 0.68. The fine-tuned model does it for 164, which is 0.82. Before you celebrate, read the questions that moved. You will usually find 30 or so fixed and a few newly broken. If the broken ones share a pattern, such as short queries or one product line, add training pairs that cover it and run again." },
        { h: "Rerankers" },
        { p: "You can fine-tune a cross-encoder reranker the same way, with query, positive and hard-negative triples. Recent versions of sentence-transformers include a trainer for cross-encoders. Rerankers often give the larger accuracy gain, at the cost of extra latency per query. A good order is: measure, add an off-the-shelf reranker, then fine-tune whichever stage is the bottleneck." },
        { h: "Operational catches" },
        { ul: [
          "Changing the embedding model means **re-embedding the whole corpus**. Vectors from different models are not comparable.",
          "Keep the base model's vector size in mind for your vector database.",
          "A domain-tuned model can get worse on general queries. If users ask both, test both.",
        ] },
        { tip: "Always compare against the base model on the same test set. A 'recall@5 of 0.82' means nothing alone; '0.68 to 0.82 on held-out documents' is a result." },
        { key: "Fine-tune with a contrastive loss, measure recall@k and MRR against the base model on held-out documents, and remember to re-embed the corpus when you switch." },
      ],
    },
    {
      kind: "video",
      title: "Improving RAG Retrieval by 60% with Fine-Tuned Embeddings",
      youtubeId: "v28Pu7hsJ0s",
      channel: "Adam Lucek",
      minutes: 30,
      why: "A full worked example: generating query–passage pairs from a domain corpus, training with sentence-transformers and comparing retrieval metrics before and after. The headline number is from his dataset; expect your own lift to differ.",
    },
    {
      kind: "read",
      title: "Training overview",
      url: "https://sbert.net/docs/sentence_transformer/training_overview.html",
      source: "Sentence Transformers docs",
      minutes: 25,
      why: "Read the sections on dataset format, loss functions and evaluators. Note which loss matches which data shape (pairs, triplets with negatives, scored pairs). Skip multi-GPU and the advanced callbacks for now.",
    },
    {
      kind: "practice",
      ex: 2,
      title: "Fine-tune an embedding model on your RAG corpus",
      brief: "Take the corpus from your earlier RAG project, fine-tune a small open embedding model on it, and measure the recall@5 lift on held-out documents.",
      steps: [
        "Chunk your corpus as in your RAG project. Split chunks 80/20 by source document into a train pool and a test pool.",
        "For each chunk, have an LLM write two realistic questions it answers. Drop questions that copy long phrases from the chunk.",
        "Build train pairs (anchor = question, positive = chunk) from the train pool only; keep test-pool questions as your eval queries.",
        "Measure recall@5 and MRR for the base model (for example BAAI/bge-small-en-v1.5) over the full corpus with InformationRetrievalEvaluator.",
        "Fine-tune with MultipleNegativesRankingLoss for 1 epoch, batch size as large as fits, NO_DUPLICATES sampler.",
        "Re-embed the whole corpus with the new model and measure recall@5 and MRR on the same test queries.",
        "Optional: mine hard negatives with the base model, retrain with triplets, and compare a third time.",
        "Write down the before and after numbers, training time, and three test queries the fine-tune fixed or broke.",
      ],
      check: [
        {
          q: "Why did you split the corpus by source document before generating questions, rather than splitting the questions randomly?",
          options: [
            "So that training runs faster, because each split loads less text",
            "So that test queries point to chunks the model never trained on",
            "Because sentence-transformers needs one document in each batch",
            "So that every document ends up with the same number of questions",
          ],
          answer: 1,
          explain: "Random splits put sibling questions from the same chunk in both sets, so the model has already been trained to map that chunk close to similar queries. Splitting by document measures generalisation to new content.",
        },
        {
          q: "After training, you embed only the test queries with the new model and search the vectors you stored with the base model. Recall collapses. Why?",
          options: [
            "The fine-tune overfitted badly to the training questions",
            "The learning rate was too high and damaged the base model",
            "MultipleNegativesRankingLoss is not suitable for retrieval",
            "Query and corpus vectors now come from two different models",
          ],
          answer: 3,
          explain: "Fine-tuning moves the whole embedding space, so old corpus vectors no longer line up with new query vectors. Re-embedding the corpus is a required step, and an operational cost of switching models.",
        },
        {
          q: "Your training batch size had to drop from 64 to 8 to fit memory, and the lift shrank. What is the most likely reason?",
          options: [
            "Each query had fewer in-batch negatives to learn from",
            "Small batches always make an embedding model overfit",
            "The batch size has to match the model's vector size",
            "The evaluator only gives valid scores on large batches",
          ],
          answer: 0,
          explain: "With in-batch negatives, every other passage in the batch is a negative. Fewer of them give a weaker training signal. Cached variants of the loss or mined hard negatives can recover some of it.",
        },
      ],
    },
  ],
  quiz: [
    {
      q: "Your RAG system retrieves passages on the right topic, but often not the one that answers the question. A reranker is not yet in place. What do you try first?",
      options: [
        "Fine-tune the generator to ignore the bad passages",
        "Increase the chunk size so passages hold more text",
        "Add an off-the-shelf reranker over the top 50 results",
        "Replace cosine similarity with Euclidean distance",
      ],
      answer: 2,
      explain: "Topically close but not answering is the gap rerankers close: they read query and passage together. Try the cheap step and measure before fine-tuning anything. Tuning the generator cannot add a missing passage, bigger chunks blur relevance, and the distance metric is not the issue.",
    },
    {
      q: "Why can't you use a cross-encoder alone to search a corpus of two million passages?",
      options: [
        "Cross-encoders cannot read passages longer than a sentence",
        "It must run once per query–passage pair, which is far too slow",
        "Cross-encoders produce vectors that do not fit in a vector database",
        "Cross-encoders only work well on English text",
      ],
      answer: 1,
      explain: "A cross-encoder scores each pair jointly, so it cannot precompute anything for the corpus. Two million forward passes per query is impractical. It produces scores, not vectors, which is why it reranks a short list from a bi-encoder.",
    },
    {
      q: "Your training pairs are random questions with their passages, and the fine-tune barely helps. Which change most likely gives a bigger lift?",
      options: [
        "Train for ten more epochs on the pairs you have",
        "Use a smaller batch size for more weight updates",
        "Add passages that look relevant but do not answer",
        "Shuffle the passages again before each epoch",
      ],
      answer: 2,
      explain: "Easy negatives teach little; hard negatives force the model to learn the fine distinctions your domain needs. More epochs on easy pairs overfits, and a smaller batch means fewer in-batch negatives.",
    },
    {
      q: "A teammate reports recall@5 going from 0.61 to 0.93 after fine-tuning. Test questions were generated from the same chunks as training questions. How do you read this?",
      options: [
        "As a likely overestimate, because the test chunks were seen in training",
        "As a strong and reliable result, because the gain is far above noise",
        "As proof that the base model was broken before the fine-tune began",
        "As a sign that the training batch size was too large for this corpus",
      ],
      answer: 0,
      explain: "Questions from the same chunks leak the answer. Re-split by document and measure again; the real lift is probably smaller. Nothing here says the base model or batch size was wrong.",
    },
    {
      q: "Your fine-tuned embedding model improves recall on product questions, but general questions from users now retrieve worse. What is the best next step?",
      options: [
        "Remove the general questions from the eval set from now on",
        "Go back to the base model and give up on fine-tuning for good",
        "Increase the vector size of the model so that both kinds fit",
        "Add general queries to both the training mix and the eval set",
      ],
      answer: 3,
      explain: "Narrow fine-tunes can forget general skills. If real traffic contains both kinds, the training data and evals must too. Hiding the failure or giving up are both worse, and vector size is fixed by the model.",
    },
  ],
};

/* ------------------------------------------------------------------ */
/* Chapter 5: open models and running locally                          */
/* ------------------------------------------------------------------ */

const c5: LessonChapter = {
  id: "c5",
  title: "Open-weight models and running them locally",
  summary: "Choose an open-weight model by licence and your own evals, then run it on your machine with Ollama, llama.cpp or LM Studio at the right quantization.",
  topics: [6, 7],
  outcomes: [
    "Compare open-weight model families on size, architecture and licence terms",
    "Explain why public benchmarks shortlist models but your own evals decide",
    "Run quantized models locally and choose between GGUF, AWQ and GPTQ",
  ],
  steps: [
    {
      kind: "lesson",
      title: "Open-weight model families and licences",
      minutes: 7,
      body: [
        { p: "An **open-weight** model is one whose trained weights you can download and run yourself. That is not the same as open source. Most open-weight releases do not include the training data or the full training code. A few projects, such as Ai2's OLMo, release data, code and checkpoints too, and call themselves fully open." },
        { h: "The main families" },
        { p: "New versions ship every few months, so learn the families rather than the version numbers. In late 2026 the families you will meet most are:" },
        { ul: [
          "**Qwen** from Alibaba: a wide range of sizes, from under 1B to very large mixture-of-experts models, strong at coding and multilingual tasks.",
          "**Llama** from Meta: the family that started the open-weight wave, with a large ecosystem of tools and fine-tunes.",
          "**Gemma** from Google: small and mid-size models, popular for on-device use.",
          "**Mistral**: European models from small to large, many under permissive licences.",
          "**DeepSeek**: large mixture-of-experts models, including strong reasoning models.",
          "**gpt-oss** from OpenAI, **Phi** from Microsoft, and large models from Chinese labs such as Moonshot's **Kimi** and Zhipu's **GLM**.",
        ] },
        { h: "Dense versus mixture of experts" },
        { p: "A **dense** model uses all its parameters for every token. A **mixture-of-experts** (MoE) model has many expert sub-networks and routes each token through only a few. It is described by total parameters and **active** parameters. This matters for hardware: speed depends roughly on the active parameters, but memory depends on the **total**, because every expert must be loaded. An MoE model with a large total but a small active count runs fast, but only if you can fit all of it." },
        { h: "Licences" },
        { p: "Read the licence before you build a product on a model. They fall into rough groups:" },
        { ul: [
          "**Permissive** (Apache 2.0, MIT): use, modify and sell with few conditions. Many Qwen, Mistral, DeepSeek, Phi and gpt-oss models use these.",
          "**Custom community licences**: Meta's Llama licence and Google's Gemma terms allow commercial use but add conditions, such as an acceptable-use policy, attribution requirements, or extra terms for very large companies.",
          "**Non-commercial or research-only**: some releases forbid commercial use entirely.",
        ] },
        { p: "Your fine-tune is a derivative of the base model, so the base licence's conditions usually carry over to it. If you distilled from a closed model, that provider's terms also apply to the data." },
        { tip: "Check the licence of the exact model version you use. Terms can differ between versions and sizes in the same family." },
        { key: "Pick open-weight models by family, size, architecture and licence; for MoE models, memory follows total parameters while speed follows active ones." },
      ],
    },
    {
      kind: "lesson",
      title: "Benchmarks versus your own evals",
      minutes: 5,
      body: [
        { p: "Every model release comes with a table of benchmark scores. They are useful for one thing: building a **shortlist**. They are poor at telling you which model is best for **your** task." },
        { h: "Why public benchmarks mislead" },
        { ul: [
          "**Contamination**: benchmark questions leak onto the web and into training data, so a model can score well by memory.",
          "**Saturation**: on older benchmarks, top models all score near the ceiling, so small differences are noise.",
          "**Mismatch**: a general knowledge or maths benchmark says little about extracting fields from your invoices.",
          "**Setup differences**: prompt format, few-shot examples and scoring rules change scores, and vendors pick favourable settings.",
        ] },
        { p: "Crowd-voted arenas, where people compare two anonymous answers, measure what general users like, which is often length and style. That is a real signal, but not about your task." },
        { h: "A worked example" },
        { p: "You need a model that pulls the supplier, the total and the due date from invoices. Model A leads the public reasoning benchmarks. Model B sits a few places lower. On 150 of your own invoices, B gets all three fields right on 139 and A on 127. When you read A's failures, you see that it often reformats dates and adds currency symbols that your parser rejects. No public table would have told you that." },
        { p: "A gap of 12 invoices out of 150 is worth acting on. A gap of two is not: rerun with more cases before you choose. Small eval sets give noisy scores, so treat near-ties as ties and let latency, memory or licence decide." },
        { h: "A practical selection process" },
        { ol: [
          "Filter by hard constraints: licence, size that fits your hardware, context length, languages, and support for tool calling or structured output if you need them.",
          "Shortlist three to five candidates using benchmarks relevant to your task, such as coding benchmarks for a coding task.",
          "Run every candidate on **your** eval set, with the same prompt, the same chat template handling and the same scoring.",
          "Record quality, latency and memory together. A model that is 2 points better but twice as slow may lose.",
          "Read failures side by side. Patterns in the failures often decide it.",
        ] },
        { tip: "Use the model's own chat template and recommended sampling settings. Running every model through one generic prompt format can unfairly sink a good model." },
        { key: "Benchmarks build the shortlist; your own eval set, run identically on each candidate, picks the winner." },
      ],
    },
    {
      kind: "lesson",
      title: "Running models locally and quantization",
      minutes: 8,
      body: [
        { p: "Running a model on your own machine is the fastest way to compare open models, prototype without API costs, and keep sensitive data local. Three tools dominate." },
        { ul: [
          "**Ollama**: a command-line tool and background server. `ollama pull` downloads a model, `ollama run` chats with it, and a local HTTP API on port 11434 serves apps, including an OpenAI-compatible endpoint. The easiest start.",
          "**llama.cpp**: the C/C++ inference engine underneath much of the local ecosystem. It runs GGUF files on CPUs, Apple silicon and GPUs, and includes `llama-server`, an OpenAI-compatible server. Use it when you want full control.",
          "**LM Studio**: a desktop app with a model browser and chat window, and a local server mode. It runs GGUF models and, on Macs, MLX models.",
        ] },
        { p: "Because both Ollama and llama.cpp expose OpenAI-compatible endpoints, the same client code works against a local model and a cloud API. Only the base URL and model name change." },
        { code: `from openai import OpenAI

client = OpenAI(base_url="http://localhost:11434/v1", api_key="ollama")  # key is ignored
reply = client.chat.completions.create(
    model="qwen3:4b",
    messages=[{"role": "user", "content": "Classify: 'I was charged twice.'"}],
    temperature=0,
)
print(reply.choices[0].message.content)`, lang: "python" },
        { h: "Quantization" },
        { p: "Weights are normally stored in 16-bit precision: two bytes per parameter. **Quantization** stores them in fewer bits, such as 8, 5 or 4, with a little extra data for scaling. An 8B model shrinks from about 16 GB to roughly 5 GB at 4-bit. It runs faster too, because generating each token mostly means reading weights from memory, and there are fewer bytes to read." },
        { p: "Quality degrades gradually. 8-bit is close to lossless. Around 4 to 5 bits is the usual sweet spot. Below that, quality drops faster, especially for small models. A larger model at 4-bit often beats a smaller model at 16-bit for the same memory, but test it on your evals." },
        { h: "The formats" },
        { ul: [
          "**GGUF**: the file format of llama.cpp, used by Ollama and LM Studio. One file holds weights, tokenizer and metadata. Names like `Q8_0`, `Q5_K_M` and `Q4_K_M` describe the scheme; `Q4_K_M` is a popular default. Best for laptops, Macs and CPU or mixed CPU–GPU setups.",
          "**GPTQ**: a post-training method that quantizes layer by layer, using a small calibration dataset to correct the error it introduces. Aimed at GPU serving.",
          "**AWQ**: activation-aware quantization. It finds the small share of weights that matter most, judged by activations on calibration data, and protects them. Also aimed at GPU serving, and widely supported by vLLM.",
        ] },
        { p: "Rule of thumb: GGUF for local and edge devices; AWQ, GPTQ or FP8 on recent data-centre GPUs for serving with vLLM or SGLang." },
        { tip: "Compare models at the quantization you will actually deploy. A model's 16-bit benchmark score says little about its 3-bit GGUF on your laptop." },
        { key: "Ollama, llama.cpp and LM Studio run models locally behind OpenAI-compatible APIs; 4- to 5-bit quantization cuts memory about fourfold with a small quality cost, using GGUF locally and AWQ or GPTQ on GPU servers." },
      ],
    },
    {
      kind: "read",
      title: "Ollama quickstart",
      url: "https://docs.ollama.com/quickstart",
      source: "Ollama docs",
      minutes: 15,
      why: "Follow it end to end: install, pull and run a model, then call the local API from Python. That is all you need for the practice below. Note the model tags, which include the size, and how to list what you have pulled.",
      res: 14,
    },
    {
      kind: "read",
      title: "Ollama",
      url: "https://ollama.com/",
      source: "Ollama",
      minutes: 20,
      why: "Browse the model library. For two or three models, open the page and compare the available sizes, quantizations and file sizes, and check the licence linked from each page. Pick your three candidates for the practice here.",
      res: 7,
    },
    {
      kind: "video",
      title: "Which Quantization Method is Right for You? (GPTQ vs. GGUF vs. AWQ)",
      youtubeId: "mNE_d-C82lI",
      channel: "Maarten Grootendorst",
      minutes: 16,
      why: "A comparison of the three formats and how to use them. Focus on when to pick which; library versions may have moved on since it was made.",
    },
    {
      kind: "video",
      title: "Learn Ollama in 15 Minutes",
      youtubeId: "UtSSMs6ObqY",
      channel: "Tech With Tim",
      minutes: 14,
      why: "Optional: a quick tour of pulling models, the CLI, and calling Ollama from Python. Watch it if you prefer video to the quickstart.",
    },
    {
      kind: "practice",
      ex: 0,
      title: "Score three local models on your eval set",
      brief: "Run three open models locally with Ollama and score them on an eval set from an earlier project, recording quality, latency and memory.",
      steps: [
        "Install Ollama and pull three models of different families or sizes that fit your machine, for example a 3–4B model from two families and one 7–8B model.",
        "Take 30–100 cases from an eval set you built earlier, with the same scoring code you used before.",
        "Call each model through the OpenAI-compatible endpoint at http://localhost:11434/v1 with temperature 0 and the same prompt.",
        "For each model, record the score, median and slowest latency per case, tokens per second, and the model's size on disk.",
        "Run your hosted baseline model on the same cases for comparison.",
        "Read the failures side by side and note one pattern per model.",
        "Write a short table and a one-paragraph verdict: which model would you ship for this task, and why?",
      ],
      check: [
        {
          q: "One model scored much worse than expected because it wrapped its JSON in extra text. Before ruling it out, what should you have checked?",
          options: [
            "Whether the library has a less compressed version of it",
            "Its chat template, output instruction and JSON mode settings",
            "Whether its public benchmark scores beat the other models'",
            "Whether the eval set had too many cases for a local model",
          ],
          answer: 1,
          explain: "Format failures often come from the setup, not the model's ability. Fair comparisons give each model its proper template and output constraints. Benchmarks and eval size do not explain wrapped output.",
        },
        {
          q: "Why did the 7–8B model probably generate tokens more slowly than the 3–4B models on the same machine?",
          options: [
            "Each token requires reading about twice as many bytes of weights",
            "It has a longer context window, which must be filled for each token",
            "Ollama limits larger models to a single core to save memory",
            "Larger models are always run with 16-bit weights on a laptop",
          ],
          answer: 0,
          explain: "Token generation is mostly limited by memory bandwidth: each step reads the weights. More weights means more bytes per token. Ollama does not limit cores by size, and the larger model was quantized too.",
        },
        {
          q: "Your verdict favours a 4B model that scored 3 points below the 8B model. Which argument best supports that choice?",
          options: [
            "Smaller models are always more accurate than large ones on narrow tasks",
            "It was ranked above the 8B model in the benchmark tables that you checked",
            "It met the task's quality bar, ran faster, and its failures are easy to catch",
            "It was released more recently, so its training data is more up to date",
          ],
          answer: 2,
          explain: "A shipping decision weighs quality against latency, memory and how failures can be handled. 'Always more accurate', benchmark rank or release date are not evidence about your task.",
        },
      ],
    },
  ],
  quiz: [
    {
      q: "A mixture-of-experts model has a large total parameter count but a small active parameter count. What does that mean for self-hosting?",
      options: [
        "Memory and speed both follow the small active parameter count",
        "Memory follows the active parameters, speed follows the total",
        "Memory and speed follow the total, and the model cannot be quantized",
        "Memory follows the total parameters, speed follows the active ones",
      ],
      answer: 3,
      explain: "All experts must be loaded because any token may route to any of them, so memory follows the total. Each token only computes through the active experts, so speed follows the active size. MoE models can be quantized like others.",
    },
    {
      q: "You plan to sell a product built on a fine-tuned open model. What do you check about licensing?",
      options: [
        "Nothing, because open-weight models are free for any use",
        "The base model's licence, and the terms on any distilled data",
        "Only the licence of the code that you used for fine-tuning",
        "Only whether the model can be downloaded from Hugging Face",
      ],
      answer: 1,
      explain: "Open-weight licences range from permissive to non-commercial, and your fine-tune is a derivative. Distilled data brings the teacher provider's terms too. Hosting on Hugging Face says nothing about the licence.",
    },
    {
      q: "Model A beats model B by 4 points on a popular general benchmark. On your 200-case extraction eval, B beats A by 6 points. Which do you trust for your product?",
      options: [
        "Model A, because public benchmarks use far more questions",
        "Neither, because the two results should be averaged first",
        "Model A, because published benchmark results are reviewed",
        "Model B, because your eval uses your own task and inputs",
      ],
      answer: 3,
      explain: "Public benchmarks are for shortlisting. Your eval measures the actual task. A general benchmark can be contaminated, saturated or simply about something else. Averaging mixes unrelated measurements.",
    },
    {
      q: "You must run an 8B model on a laptop with 16 GB of unified memory and no discrete GPU. Which setup fits best?",
      options: [
        "A 4- or 5-bit GGUF file in Ollama, llama.cpp or LM Studio",
        "The 16-bit Hugging Face weights in Transformers",
        "An AWQ model served with vLLM, using the laptop's CPU cores",
        "A GPTQ model loaded through a kernel that requires CUDA",
      ],
      answer: 0,
      explain: "16-bit weights take about 16 GB, which leaves no room. GGUF is built for CPUs and Apple silicon, and a 4–5 bit file is around 5–6 GB. AWQ and GPTQ target GPU serving.",
    },
    {
      q: "Why does a 4-bit model usually generate tokens faster than the same model in 16-bit on the same hardware?",
      options: [
        "The quantized model skips some of its layers for each token",
        "The quantized model works with a shorter context window",
        "There are far fewer bytes of weights to read for each token",
        "GPUs can only do their arithmetic natively in 4-bit numbers",
      ],
      answer: 2,
      explain: "Each decoding step reads all the weights; fewer bytes means less time. Quantization keeps all layers and the context, and GPUs support many precisions.",
    },
    {
      q: "Your prototype calls a cloud API through the OpenAI Python client. You want to test a local model with the least code change. What do you do?",
      options: [
        "Rewrite the app to call llama.cpp's C functions",
        "Change the client's base URL and the model name",
        "Convert the model to AWQ and load it in the app",
        "Export the model to ONNX and run it in the app",
      ],
      answer: 1,
      explain: "Ollama, llama.cpp's server and LM Studio expose OpenAI-compatible endpoints, so the swap is a base URL and a model name. The other options add work without being needed.",
    },
  ],
};

/* ------------------------------------------------------------------ */
/* Chapter 6: GPU memory and serving                                   */
/* ------------------------------------------------------------------ */

const c6: LessonChapter = {
  id: "c6",
  title: "GPU memory math and serving at scale",
  summary: "Estimate GPU memory from weights plus KV cache, and serve models with vLLM or SGLang using continuous batching and paged attention.",
  topics: [8, 9],
  outcomes: [
    "Estimate GPU memory for a model at a given precision, context length and number of concurrent requests",
    "Explain what continuous batching and paged attention do for throughput",
    "Choose a serving engine and tune for throughput or latency",
  ],
  steps: [
    {
      kind: "lesson",
      title: "GPU memory math: weights plus KV cache",
      minutes: 8,
      body: [
        { p: "Before you rent a GPU, do the arithmetic. Serving memory has two big parts: the **weights** and the **KV cache**. Add some overhead for activations and the runtime, and you have your answer." },
        { h: "Weights" },
        { p: "Weights take the number of parameters times the bytes per parameter. At 16-bit, that is 2 bytes; at 8-bit, 1 byte; at 4-bit, about half a byte, plus a little for scaling factors." },
        { ul: [
          "8B at 16-bit: 8 billion × 2 bytes = **16 GB**. At 4-bit: about **4 to 5 GB**.",
          "70B at 16-bit: **140 GB**. At 4-bit: about **35 to 40 GB**.",
        ] },
        { h: "The KV cache" },
        { p: "When a transformer generates text, each layer computes a **key** and a **value** vector for every token so far. Recomputing them for each new token would be wasteful, so the server stores them: that store is the KV cache. It grows with every token of every active request." },
        { p: "The cache size per token is: 2 (one key, one value) × number of layers × number of KV heads × head dimension × bytes per value. Many modern models use **grouped-query attention**, where several query heads share one KV head. That makes the number of KV heads much smaller than the number of attention heads, and shrinks the cache a lot." },
        { h: "Worked example" },
        { p: "A Llama 3.1 8B-style model has 32 layers, 8 KV heads and a head dimension of 128. With a 16-bit cache, each token takes 2 × 32 × 8 × 128 × 2 bytes = 131,072 bytes, which is 128 KB. A 32k-token context (32,768 tokens) therefore needs about **4 GB** of cache for a single request." },
        { p: "A Llama 3.1 70B-style model has 80 layers with the same 8 KV heads and head dimension. That is 320 KB per token, or about **10 GB** for one 32k-token request." },
        { code: `def kv_gb(layers, kv_heads, head_dim, tokens, bytes_per=2, requests=1):
    return 2 * layers * kv_heads * head_dim * bytes_per * tokens * requests / 1024**3

def weights_gb(params_b, bits):
    return params_b * 1e9 * bits / 8 / 1024**3

print(weights_gb(8, 16), kv_gb(32, 8, 128, 32_768))   # ~14.9 GiB + 4.0 GiB
print(weights_gb(70, 4), kv_gb(80, 8, 128, 32_768))   # ~32.6 GiB + 10.0 GiB`, lang: "python" },
        { h: "Putting it together" },
        { ul: [
          "8B at 16-bit with one 32k request: 16 + 4 = 20 GB, plus overhead. Tight on a 24 GB GPU.",
          "8B at 4-bit with one 32k request: about 5 + 4 = 9 GB. Note that the cache is now nearly as big as the weights.",
          "70B at 16-bit with one 32k request: 140 + 10 = 150 GB. Two 80 GB GPUs.",
          "70B at 4-bit with one 32k request: about 35–40 + 10 = 45–50 GB. One 80 GB GPU, with room for a few more requests.",
        ] },
        { p: "The cache scales with **concurrent requests**. Eight users each at 32k on the 8B model need 32 GB of cache, double the 16-bit weights. Quantizing weights does not shrink the cache. Servers can store the cache in 8-bit to halve it, and you can cap the maximum context length." },
        { tip: "Leave headroom. Budget roughly 10–20% beyond weights plus cache for activations, the CUDA runtime and fragmentation. Servers like vLLM pre-allocate a fixed share of GPU memory and fill what remains after the weights with KV cache blocks." },
        { key: "Memory is weights (parameters × bytes) plus KV cache (2 × layers × KV heads × head dim × bytes × tokens × requests); at long contexts and many users, the cache dominates." },
      ],
    },
    {
      kind: "lesson",
      title: "Continuous batching and paged attention",
      minutes: 7,
      body: [
        { p: "Generating text has two phases. **Prefill** processes the whole prompt at once; it is compute-heavy and fast per token. **Decode** produces one token at a time per request; each step must read all the model weights from GPU memory, and that memory bandwidth, not arithmetic, is the bottleneck." },
        { p: "That is why batching matters so much. Reading the weights once and using them for 32 requests costs almost the same as using them for one. More requests per step means far more tokens per second overall, which is **throughput**." },
        { h: "The trouble with static batching" },
        { p: "The naive approach collects a batch of requests, runs them together, and returns when all are done. But requests finish at very different lengths. A one-line answer sits idle in its slot while a 2,000-token answer finishes, and new requests wait in the queue until the whole batch is done. The GPU is busy, but much of the work is padding." },
        { h: "Continuous batching" },
        { p: "**Continuous batching**, also called in-flight or iteration-level batching, schedules at every decode step instead of once per batch. When a request finishes, its slot is freed immediately; when a request arrives, it joins at the next step. The batch is always as full as memory allows. The idea was introduced by the Orca research system in 2022 and is now standard in vLLM, SGLang and other engines. It raises throughput substantially and also cuts queueing delay, because new requests do not wait for a whole batch to finish." },
        { h: "Paged attention" },
        { p: "Continuous batching needs memory for many KV caches of unpredictable length. Early servers reserved one contiguous block per request, sized for the maximum length. Most of that space was never used, and the gaps between blocks were wasted too." },
        { p: "**PagedAttention**, introduced with vLLM in 2023, borrows the idea of virtual memory pages from operating systems. The KV cache is split into small fixed-size blocks. A request gets new blocks only as it grows, and a block table maps its tokens to blocks anywhere in memory. Waste drops to the last partly filled block. That means more concurrent requests fit on the same GPU, which means bigger batches and more throughput. Blocks can also be **shared**: requests with the same system prompt can reuse the same cached prefix." },
        { h: "Throughput versus latency" },
        { p: "Users feel two latencies: **time to first token** (mostly prefill and queueing) and **time per output token** (decode speed). Bigger batches raise total throughput but make each decode step a little slower, so each user sees tokens arrive a bit more slowly. A chat product may cap batch size to keep responses snappy; an offline job that labels a million documents should push the batch as large as memory allows." },
        { tip: "Do not judge a server by one request at a time. Load-test with realistic concurrency and prompt lengths, and report throughput alongside the 50th and 95th percentile latencies." },
        { key: "Continuous batching refills the batch at every decode step so the GPU never waits on the slowest request; paged attention stores the KV cache in blocks so far more requests fit at once." },
      ],
    },
    {
      kind: "video",
      title: "The KV Cache: Memory Usage in Transformers",
      youtubeId: "80bIUggRJf4",
      channel: "Efficient NLP",
      minutes: 9,
      why: "A short visual explanation of what the KV cache stores and how its size grows with layers, heads and sequence length. Watch it before the practice.",
    },
    {
      kind: "lesson",
      title: "Choosing and running a serving engine",
      minutes: 6,
      body: [
        { p: "For production serving of open models on GPUs, two open-source engines lead in late 2026, and you will still meet a third." },
        { ul: [
          "**vLLM**: the most widely used. PagedAttention, continuous batching, prefix caching, quantized models (AWQ, GPTQ, FP8 and more), multi-GPU tensor parallelism, and serving many LoRA adapters on one base model. Ships an OpenAI-compatible server.",
          "**SGLang**: a fast engine with **RadixAttention**, which caches and reuses shared prompt prefixes across requests in a tree. It is especially strong for workloads with heavily shared prefixes, such as agents, few-shot prompts and multi-turn chat. Also OpenAI-compatible.",
          "**TGI**, Hugging Face's Text Generation Inference, was a popular choice for years. Hugging Face has since put it into maintenance mode and recommends vLLM or SGLang for new deployments.",
        ] },
        { p: "For local and single-user work, Ollama and llama.cpp from the previous chapter remain the right tools. They are not built for many concurrent users on data-centre GPUs." },
        { h: "Starting a server" },
        { p: "With vLLM, one command downloads a model and serves it behind an OpenAI-compatible API. Your application code stays the same as with any hosted API." },
        { code: `pip install vllm
vllm serve Qwen/Qwen3-8B --max-model-len 32768 --gpu-memory-utilization 0.90

# serve a LoRA adapter on top of the base model
vllm serve Qwen/Qwen3-8B --enable-lora --lora-modules tickets=./ticket-sft/adapter`, lang: "bash" },
        { p: "`--max-model-len` caps the context and so the worst-case KV cache per request. `--gpu-memory-utilization` sets the share of GPU memory vLLM may use; what remains after the weights becomes KV cache blocks. The server logs how many tokens of cache fit, which tells you the maximum concurrency." },
        { h: "Tuning knobs" },
        { ul: [
          "**Shorter max context** leaves room for more concurrent requests.",
          "**Quantized weights** (AWQ, GPTQ, FP8) free memory for cache and speed up decode.",
          "**Prefix caching** reuses the cache for shared system prompts.",
          "**Tensor parallelism** splits a model too big for one GPU across several.",
          "**Speculative decoding** uses a small draft model to propose tokens that the large model verifies, cutting latency for some workloads.",
        ] },
        { tip: "Serve your fine-tune as a LoRA adapter on a shared base model if you have several tasks. One GPU can host many adapters, instead of one full model copy per task." },
        { key: "Use vLLM or SGLang for multi-user GPU serving behind an OpenAI-compatible API; tune context length, quantization and prefix caching to trade memory for concurrency." },
      ],
    },
    {
      kind: "read",
      title: "vLLM quickstart",
      url: "https://docs.vllm.ai/en/latest/getting_started/quickstart/",
      source: "vLLM docs",
      minutes: 30,
      why: "Read both halves: offline batch inference with the LLM class, and the OpenAI-compatible server. If you have a GPU (a free Colab one is enough for a small model), run the server and call it with the OpenAI client. You will need this to serve your fine-tune in the course project.",
      res: 15,
    },
    {
      kind: "read",
      title: "vLLM documentation",
      url: "https://docs.vllm.ai/",
      source: "vLLM",
      minutes: 90,
      why: "Use it as reference. Read the pages on supported quantization methods, LoRA adapters and automatic prefix caching, and the engine arguments that control memory (max model length, GPU memory utilization). Skip the distributed and developer sections unless you need multi-GPU serving.",
      res: 6,
    },
    {
      kind: "video",
      title: "Fast LLM Serving with vLLM and PagedAttention",
      youtubeId: "5ZlavKF_98U",
      channel: "Anyscale",
      minutes: 32,
      why: "The vLLM authors present the engine and its PagedAttention algorithm. Watch for how cache memory is wasted without paging. The talk is from 2023, so use the docs for current features and commands.",
    },
    {
      kind: "practice",
      ex: 1,
      title: "Work out GPU memory for 8B and 70B models",
      brief: "Estimate serving memory for an 8B and a 70B model at 16-bit and 4-bit weights with a 32k context, then decide which GPUs each setup needs.",
      steps: [
        "Find the config.json of an 8B and a 70B model on Hugging Face (Llama 3.1 or a similar family). Note num_hidden_layers, num_key_value_heads and the head dimension (hidden_size divided by num_attention_heads, unless head_dim is given).",
        "Compute weight memory for each model at 16-bit and at 4-bit.",
        "Compute KV cache per token with a 16-bit cache, then for one 32k-token request.",
        "Add 10–20% overhead and total the four setups (two models × two precisions) for one request.",
        "Repeat for 8 concurrent 32k requests, and again with an 8-bit KV cache.",
        "For each setup, pick the smallest common GPU configuration that fits (24 GB, 48 GB, 80 GB, or several 80 GB cards).",
        "Write one sentence per setup on what dominates the memory: weights or cache.",
      ],
      check: [
        {
          q: "For the 8B model with 4-bit weights and 8 concurrent 32k-token requests (16-bit cache), what dominates memory?",
          options: [
            "The weights, at about 16 GB",
            "Activations, at about 40 GB",
            "The KV cache, at about 32 GB",
            "Neither, both are about 5 GB",
          ],
          answer: 2,
          explain: "About 4 GB of cache per 32k request × 8 = about 32 GB, against about 5 GB of 4-bit weights. At long contexts and real concurrency the cache, not the weights, sets the GPU size.",
        },
        {
          q: "Why do num_key_value_heads matter more than num_attention_heads for your cache estimate?",
          options: [
            "Several query heads share each stored key and value",
            "They don't matter, as the cache uses attention heads",
            "They set the vocabulary size, which sets the cache size",
            "They only affect training, when the cache is first built",
          ],
          answer: 0,
          explain: "Grouped-query attention stores one key and value per KV head, shared by a group of query heads. Using the attention head count would overestimate the cache several times over (four times, for a model with 32 query heads and 8 KV heads).",
        },
        {
          q: "The 70B model with 4-bit weights fits on one 80 GB GPU for a single 32k request. What happens to concurrency if you switch the KV cache to 8-bit?",
          options: [
            "Nothing, because the cache was already quantized along with the weights",
            "The weights shrink to 2-bit, which frees half of the GPU",
            "Concurrency drops, because 8-bit values are slower to read",
            "Roughly twice as many concurrent requests fit in the memory",
          ],
          answer: 3,
          explain: "Weight quantization does not touch the cache. Halving the bytes per cached value halves the cache per request, so about twice as many requests fit in the same leftover memory.",
        },
      ],
    },
  ],
  quiz: [
    {
      q: "Using 2 × layers × KV heads × head dim × bytes, what is the 16-bit KV cache for one 32k-token request on a model with 32 layers, 8 KV heads and head dimension 128?",
      options: [
        "About 0.5 GB",
        "About 4 GB",
        "About 16 GB",
        "About 32 GB",
      ],
      answer: 1,
      explain: "2 × 32 × 8 × 128 × 2 bytes = 128 KB per token; × 32,768 tokens = 4 GiB. 16 GB is the 8B model's 16-bit weights, not its cache; 32 GB would be eight such requests.",
    },
    {
      q: "Your 8B model serves fine for one user, but runs out of memory with 20 users at long contexts. You already use 4-bit weights. Which change helps most?",
      options: [
        "Quantize the model's weights further, down to 2-bit",
        "Cap the context length and use an 8-bit KV cache",
        "Switch the server from continuous to static batching",
        "Turn off paged attention to free the block table",
      ],
      answer: 1,
      explain: "With 4-bit weights at around 5 GB, the per-request KV cache is the problem, so shrink the cache: cap the context and halve the bytes per value. 2-bit weights save little memory and cost quality; static batching and disabling paging waste more memory, not less.",
    },
    {
      q: "What does continuous batching change compared with static batching?",
      options: [
        "Requests can join and leave the batch at every decode step",
        "Requests are run one at a time, which lowers their latency",
        "The KV cache is compressed so that larger batches will fit",
        "Prefill and decode are run on two separate groups of GPUs",
      ],
      answer: 0,
      explain: "The key change is iteration-level scheduling. Static batching waits for the longest request, leaving slots idle and new requests queued. Cache compression and splitting prefill and decode across GPUs are separate techniques.",
    },
    {
      q: "Why does batching raise decode throughput so much?",
      options: [
        "Requests in the same batch can share parts of one answer",
        "Requests in a batch skip the prefill phase of generation",
        "One read of the weights from memory serves many requests",
        "GPUs raise their clock speed when they run large batches",
      ],
      answer: 2,
      explain: "Each decode step reads all the weights; using them for 32 requests instead of one multiplies tokens per second for little extra time. Requests still get their own answers and their own prefill.",
    },
    {
      q: "What problem does PagedAttention solve?",
      options: [
        "Slow tokenization when prompts are many thousands of tokens",
        "Attention that becomes less accurate over very long contexts",
        "Model weights that take too long to load from disk at startup",
        "Cache memory wasted on reserved blocks that are never filled",
      ],
      answer: 3,
      explain: "Allocating the cache in small blocks on demand removes most of the waste, so more requests fit and batches grow. It does not change attention's maths, tokenization or weight loading.",
    },
    {
      q: "You run an overnight job that labels five million documents with a self-hosted model. Nobody waits on individual results. How do you tune the server?",
      options: [
        "Use small batches for a fast first token",
        "Raise concurrency as far as memory allows",
        "Run one request at a time to avoid errors",
        "Disable prefix caching to save GPU memory",
      ],
      answer: 1,
      explain: "Offline jobs care about total tokens per second, not per-request latency, so fill the GPU. Small batches optimise interactive latency. If the documents share an instruction prefix, prefix caching saves work.",
    },
    {
      q: "Your team starts a new GPU serving deployment for an open model in late 2026. Which engine choice is best supported?",
      options: [
        "TGI, because it is the newest engine from Hugging Face",
        "Ollama, because it is best with hundreds of users at once",
        "A Flask app that calls generate() in the Transformers library",
        "vLLM or SGLang, behind their OpenAI-compatible servers",
      ],
      answer: 3,
      explain: "Hugging Face put TGI into maintenance mode and recommends vLLM or SGLang. Ollama targets local, few-user use, and a plain generate() loop has none of the batching or memory management.",
    },
  ],
};

/* ------------------------------------------------------------------ */
/* Final exam                                                          */
/* ------------------------------------------------------------------ */

const exam: QuizQuestion[] = [
  {
    q: "A colleague wants to fine-tune a model on your 400-page product manual so it can answer customer questions accurately. The manual changes monthly. What do you recommend?",
    options: [
      "Use retrieval over the manual, and refresh the index each month",
      "Use LoRA on the manual, and repeat the training run every month",
      "Use full fine-tuning, because LoRA adapters cannot store facts",
      "Use DPO, with pages of the manual as the chosen answers",
    ],
    answer: 0,
    explain: "This is changing knowledge that needs accurate recall, so retrieval fits. Monthly retraining still gives unreliable recall with no sources, and neither full fine-tuning nor DPO fixes that.",
  },
  {
    q: "How would you explain LoRA to an interviewer?",
    options: [
      "It stores the whole model in 4-bit so that it trains on small GPUs",
      "It freezes the model and trains a small low-rank update to its layers",
      "It trains only the last few layers and freezes all the earlier ones",
      "It trains a smaller copy of the model on the larger model's answers",
    ],
    answer: 1,
    explain: "LoRA learns a low-rank update on top of frozen weights. The 4-bit storage is what QLoRA adds, training the last layers is an older form of partial fine-tuning, and training a smaller copy is distillation.",
  },
  {
    q: "You have trained five LoRA adapters for five tasks on the same 8B base model. Traffic on each is light. How do you serve them cheaply?",
    options: [
      "Merge each adapter and run five full models on five GPUs",
      "Merge all five adapters into one model by adding them together",
      "Load one base model and attach the right adapter per request",
      "Retrain one adapter per customer to spread the load",
    ],
    answer: 2,
    explain: "Engines such as vLLM can serve several adapters over one shared base model, so you pay for the base weights once. Five merged models multiply the memory, and adding adapters together can make the tasks interfere.",
  },
  {
    q: "Your fine-tune beats the prompted baseline by 12 points on a test set you generated with the same seed prompts as the training data. What do you do before announcing it?",
    options: [
      "Check for overlap, then re-test both on real held-out inputs",
      "Train for another epoch to see whether the gap gets wider",
      "Repeat the same test at a higher temperature to confirm it",
      "Compare the final training losses of the two models instead",
    ],
    answer: 0,
    explain: "Shared seeds make near-duplicates likely, so the gain may be memorisation. A clean set from real inputs settles it. More training, sampling changes and training loss do not test generalisation.",
  },
  {
    q: "You can verify every answer with unit tests, you have thousands of prompts but no reference solutions, and the model solves about 20% of them today. Which method fits best?",
    options: [
      "Supervised fine-tuning on the prompts alone",
      "DPO on model answers that are paired up at random",
      "A larger LoRA rank on the same base model",
      "Reinforcement fine-tuning, graded by the tests",
    ],
    answer: 3,
    explain: "Checkable answers, no targets and a success rate above zero are the conditions for reinforcement fine-tuning. SFT needs target answers, random pairs carry no preference signal, and rank is a setting rather than a training method.",
  },
  {
    q: "A student model distilled from a frontier teacher keeps making the same wrong category choice on refund emails. The teacher makes it too. Where do you fix it?",
    options: [
      "In the LoRA rank, so that the student has more capacity",
      "In the serving settings, by lowering the temperature to zero",
      "In the training data, by correcting or dropping those labels",
      "In the quantization level, by serving the student in 16-bit",
    ],
    answer: 2,
    explain: "The student copied an error in its training targets. Extra capacity would copy it more faithfully, and serving settings or precision do not change what was taught.",
  },
  {
    q: "You fine-tune the embedding model behind your RAG system. What must happen before you can ship it?",
    options: [
      "Re-embed the corpus and compare recall@k on held-out queries",
      "Fine-tune the generator on the same query and passage pairs",
      "Switch the vector database to a different distance metric",
      "Shorten the chunks so that they match the new vectors better",
    ],
    answer: 0,
    explain: "Vectors from two models are not comparable, so the stored corpus must be rebuilt, and the comparison shows whether the change helped. The generator, distance metric and chunk length can all stay as they are.",
  },
  {
    q: "Roughly how much GPU memory do the weights of a 70B model need at 16-bit and at 4-bit?",
    options: [
      "About 70 GB and 18 GB",
      "About 140 GB and 35–40 GB",
      "About 280 GB and 70 GB",
      "About 560 GB and 140 GB",
    ],
    answer: 1,
    explain: "16-bit is 2 bytes per parameter, so 70 billion × 2 = 140 GB. 4-bit is about half a byte, so 35 GB plus some scaling data. 280 GB would be 32-bit weights.",
  },
  {
    q: "An 8B model needs about 128 KB of KV cache per token. You want 10 concurrent requests at 8k tokens each, with 16-bit weights. Which estimate is right, before overhead?",
    options: [
      "About 17 GB",
      "About 20 GB",
      "About 26 GB",
      "About 56 GB",
    ],
    answer: 2,
    explain: "Each request needs 128 KB × 8,192 tokens, about 1 GB, so ten need about 10 GB. Add 16 GB of weights for about 26 GB. 17 GB counts only one request, and 56 GB uses the cache for 32k requests.",
  },
  {
    q: "On your server, short requests wait a long time whenever one user asks for a very long answer. The server uses static batching. How does continuous batching help?",
    options: [
      "The long answer is cut short so that the whole batch ends sooner",
      "Each request gets its own copy of the weights, so none has to wait",
      "Long requests are moved to the CPU so that the GPU serves short ones",
      "Finished requests free their slots for waiting ones at the next step",
    ],
    answer: 3,
    explain: "Scheduling at every step means short requests leave early and waiting ones join, so nobody waits for the longest answer. Answers keep their full length, and the weights are still shared.",
  },
  {
    q: "You raise the maximum number of concurrent requests on a vLLM server. Total tokens per second goes up, but users say text now appears more slowly. What is happening?",
    options: [
      "Too many requests have corrupted parts of the KV cache",
      "Larger batches raise total output but slow each decode step",
      "The server has switched the model to a lower precision",
      "The higher limit has switched continuous batching off for new requests",
    ],
    answer: 1,
    explain: "Each step does more work in a larger batch, so total output rises while each user's tokens come a little slower. Set the limit from your latency target. Concurrency does not change precision or turn batching off.",
  },
  {
    q: "Your small fine-tuned model costs a tenth as much as the prompted frontier model, but scores 6 points lower on your eval. What is the most useful next step?",
    options: [
      "Ship it now, because a tenfold cost saving outweighs a 6-point loss",
      "Drop it now, because the frontier model has the higher eval score",
      "Report the latency and cost results, and leave out the quality score",
      "Read the failures to see whether better data or routing closes the gap",
    ],
    answer: 3,
    explain: "Cost and quality have to be weighed against what the task requires, and the failures show whether the gap can be closed or routed around. Shipping or dropping it on one number skips that, and hiding the quality result is not honest.",
  },
];

export const lessons: LessonCourse = {
  courseId: "p8",
  chapters: [c1, c2, c3, c4, c5, c6],
  exam,
};
