import type { LessonChapter, LessonCourse, QuizQuestion } from "./types";

const c1: LessonChapter = {
  id: "c1",
  title: "When to use RAG, and how to prepare your documents",
  summary: "Decide whether a problem needs retrieval at all, then turn messy files into clean, labeled chunks.",
  topics: [0, 1, 2],
  outcomes: [
    "Choose between RAG, long context, fine-tuning and tools, and defend the choice",
    "Parse PDFs, HTML and tables without losing their structure",
    "Pick a chunking strategy and explain what chunk size and overlap trade off",
  ],
  steps: [
    {
      kind: "lesson",
      title: "What RAG is, and when to use it",
      minutes: 6,
      body: [
        { p: "A language model knows two things: what was in its training data, and what you put in the prompt. Your company handbook is not in the first, so it has to go in the second. Retrieval-augmented generation, or RAG, means finding the relevant pieces of your own data when a question arrives and adding them to the prompt, so the model answers from them." },
        { h: "The two halves" },
        { p: "Every RAG system has an offline path that prepares the data and an online path that answers questions." },
        {
          ol: [
            "**Indexing, offline.** Parse files into clean text, split the text into chunks, build a vector index and usually a keyword index, and store metadata with each chunk.",
            "**Answering, online.** Take the question, find candidate chunks, rank them, put the best few in a prompt, and generate an answer that cites them.",
          ],
        },
        { p: "Keep the two steps of the online path apart in your head. Retrieval finds evidence. Generation writes from it. If the right chunk never reaches the prompt, no prompt wording can save the answer. That is why most of this course is about retrieval." },
        { h: "Four ways to give a model what it lacks" },
        {
          ul: [
            "**Long context.** Put the whole corpus in the prompt. There is no index to build and nothing to miss. In 2024 Anthropic suggested this for knowledge bases under about 200,000 tokens, roughly 500 pages. Windows are larger now, but every question still pays for every token, and accuracy tends to slip as the input grows.",
            "**RAG.** Fetch a few chunks per question. It scales to millions of documents, stays fresh when you re-index, and can respect who is allowed to see what. The price is a retrieval system that you must build and measure.",
            "**Fine-tuning.** Change the model's weights with examples. It is good for tone, format and narrow repeated tasks. It is a poor way to store facts: they go out of date, and you cannot cite them.",
            "**Tools.** Let the model call an API or a database. This is right for live values and for calculations over records, such as an order status or a count.",
          ],
        },
        { h: "A worked example" },
        { p: "You are building an assistant for a software company. It has 8,000 pages of product docs, a ticket database, and prices that change daily. Users also want answers in a short, friendly style." },
        {
          ul: [
            "The docs are large, they change, and answers need links. Use RAG.",
            "“How many tickets did we close last week?” is a count over records. Use a database tool. Retrieving ten tickets cannot count ten thousand.",
            "A price must be right at this moment. Use an API call, not yesterday's index.",
            "The style is behavior, not knowledge. Start with instructions in the prompt, and consider fine-tuning only if that fails.",
          ],
        },
        { p: "One product, four needs, three mechanisms. Real systems mix them, and a good interview answer says which need each part serves." },
        { tip: "RAG does not mean “vector database”. Keyword search, a SQL query, or an agent running `grep` are all retrieval. Start from the questions people ask, then pick the simplest method that finds the evidence." },
        { key: "Use long context when the corpus is small and stable, RAG when it is large, changing or permissioned, tools for live or structured data, and fine-tuning for behavior rather than facts." },
      ],
    },
    {
      kind: "video",
      title: "I don't use RAG, I just retrieve documents",
      youtubeId: "Evlk9J-B_uc",
      channel: "Hamel Husain",
      minutes: 26,
      why: "Ben Clavié, a retrieval researcher, explains why “RAG is dead” only applies to naive single-vector search. Listen for the difference between retrieval as an idea and one popular implementation of it.",
    },
    {
      kind: "read",
      title: "Stop Saying RAG Is Dead (series)",
      url: "https://hamel.dev/notes/llm/rag/not_dead.html",
      source: "Hamel Husain and Ben Clavié",
      minutes: 60,
      why: "Read the overview now. Part 1 is the annotated version of the video above, so use it as notes. Come back for part 2 (retrieval evals) and part 6 (context rot) in chapter 5. The other parts are optional.",
      res: 20,
    },
    {
      kind: "lesson",
      title: "Ingestion: from messy files to clean, labeled text",
      minutes: 6,
      body: [
        { p: "Search can only find what parsing produced. If a price table arrives as a jumble of numbers, or a legal footer repeats in every chunk, a better embedding model will not help. Ingestion is dull work, and it is often where the biggest quality gains are." },
        { h: "Each format breaks in its own way" },
        {
          ul: [
            "**Digital PDFs** store characters by position on the page, not in reading order. Two columns can get read straight across. You need a parser that understands layout.",
            "**Scanned PDFs** are only pictures. They need optical character recognition or a vision model.",
            "**HTML** mixes the article with menus, cookie banners and footers. Extract the main content, and keep the headings.",
            "**Tables** suffer most. Flattened into one line, a number loses its row and its column.",
          ],
        },
        { p: "Here is what a lost table looks like. The source says the Pro plan costs 40 dollars with 10 seats. Naive extraction yields “Plan Price Seats Basic 15 3 Pro 40 10”. Once a chunk boundary falls in the middle, nobody can tell what 40 means. Keep tables as Markdown or HTML, or write each row as a sentence that repeats the headers: “Pro plan: price 40 dollars, seats 10.”" },
        { h: "Tools" },
        { p: "**Docling** is an open-source converter that turns PDFs, Office files and HTML into Markdown or JSON, with layout and table recognition. **Unstructured** splits files into typed elements, such as title, paragraph and table. **LlamaParse** is a hosted parser aimed at complex layouts. You can also send a difficult page to a vision-capable model and ask for Markdown, but then check it for invented values." },
        {
          code: String.raw`from docling.document_converter import DocumentConverter

result = DocumentConverter().convert("pricing-guide.pdf")
markdown = result.document.export_to_markdown()
print(markdown[:2000])   # read it before you index it`,
          lang: "python",
        },
        { p: "Do not choose from a feature list. Take your ten ugliest documents, run two parsers, and compare the output with the originals." },
        { h: "Clean, then label" },
        { p: "Remove text that repeats on every page. Rejoin words split by a hyphen at a line break. Drop exact duplicate files. Keep headings and lists, because the next step uses them." },
        { p: "Then attach metadata to every chunk: a stable document id, the source link, the title, the heading path, the page, the last-modified date, the version, and who may see it. Metadata earns its place three times. It lets you **filter**, for example to version 3 only. It lets you **cite**, with a link to the right page. And it lets you **update**, because you can find and replace the chunks of one changed file." },
        { tip: "Before you embed anything, print twenty random chunks and read them. It takes ten minutes. Skip it and you may spend a week tuning search to fix a table that was already broken." },
        { key: "Parse with structure, strip repeated noise, and attach the metadata you will need for filtering, citing and updating, because later stages cannot recover what ingestion loses." },
      ],
    },
    {
      kind: "lesson",
      title: "Chunking: size, overlap and structure",
      minutes: 7,
      body: [
        { p: "You rarely index a whole document as one unit. An embedding squeezes its input into a single vector, so forty pages become a blurry average of forty topics. You also want to send the model the relevant part, not the whole file. So you split documents into chunks." },
        { h: "Four strategies" },
        {
          ul: [
            "**Fixed-size** cuts every N tokens. It is simple and predictable, and it will cut a sentence or a table in half.",
            "**Recursive** tries large natural breaks first. It splits on blank lines, then line breaks, then sentences or words, until each piece fits the limit. It is a strong default.",
            "**Structure-aware** follows the document itself: Markdown headings, functions in code, articles in a law. It works well when the structure is real.",
            "**Semantic** embeds sentences and cuts where the topic seems to change. It costs more to build and does not reliably beat the simpler methods.",
          ],
        },
        { h: "What size trades off" },
        { p: "A small chunk gives a sharp match, because it is about one thing. But it may not hold enough to answer the question. A large chunk carries more context, but its embedding is diluted and it fills the prompt with text you did not need." },
        { p: "Overlap repeats the end of one chunk at the start of the next, so that a fact on the boundary survives in one piece. It also stores duplicate text, which can take up places in your results." },
        { p: "Chroma measured this in its chunking study by counting how many of the relevant tokens came back. A recursive splitter at 200 tokens with no overlap did consistently well. A setting of 800 tokens with 400 overlap did below average on recall and worst on efficiency. Use that as a starting point, not a law. The study's corpora are not yours." },
        { h: "Search small, read large" },
        { p: "**Parent-child chunking** separates the text you search from the text you send. You index small child chunks. When one matches, you give the model its larger parent section. You get sharp matching and enough context, at the price of a little more bookkeeping." },
        { p: "A cheaper trick helps almost everywhere. Put the title and heading path at the top of each chunk. “Processed within 14 days” says nothing on its own. “Billing guide, Refunds, EU customers: processed within 14 days” can be found." },
        {
          code: String.raw`import re

def split_markdown(title: str, text: str, max_words: int = 200) -> list[str]:
    """Split on headings, then paragraphs. Prefix each chunk with its heading path."""
    chunks, path = [], []
    for block in re.split(r"\n(?=#{1,6} )", text):
        heading = re.match(r"(#{1,6}) (.+)", block)
        if heading:
            level = len(heading.group(1))
            path = path[: level - 1] + [heading.group(2).strip()]
        prefix = " > ".join([title, *path])
        buffer: list[str] = []
        for para in block.split("\n\n"):
            if buffer and len(" ".join([*buffer, para]).split()) > max_words:
                chunks.append(prefix + "\n" + "\n\n".join(buffer))
                buffer = []
            buffer.append(para)
        if buffer:
            chunks.append(prefix + "\n" + "\n\n".join(buffer))
    return chunks   # words are a rough stand-in; count real tokens in production`,
          lang: "python",
        },
        { h: "A worked example" },
        { p: "Take an API guide in Markdown. Split it at the headings first. Sections under the limit stay whole. Longer ones are split at paragraphs. Code samples are never cut, because half a function is useless. Every chunk starts with a path such as “API guide, Authentication, Refresh tokens”." },
        { tip: "Check your embedding model's input limit, and count in its tokens, not characters. Many models silently cut off whatever is too long, so the end of a large chunk may never be indexed." },
        { key: "Chunking is a setting you measure: start with structure-aware or recursive chunks of a few hundred tokens plus their heading path, then let recall on your own questions decide." },
      ],
    },
    {
      kind: "read",
      title: "Evaluating chunking strategies for retrieval",
      url: "https://www.trychroma.com/research/evaluating-chunking",
      source: "Chroma research",
      minutes: 30,
      why: "Read the metrics section and the results table closely, because you will copy this method in the next chapter. Skim the details of the two new chunkers. Note the authors' own limits: small, synthetic datasets.",
      res: 18,
    },
    {
      kind: "video",
      title: "The 5 Levels Of Text Splitting For Retrieval",
      youtubeId: "8OJC21T2SL4",
      channel: "Greg Kamradt",
      minutes: 69,
      why: "Optional, for depth. Watch the first three levels (character, recursive, document-specific) to see real text being split. The semantic and agentic levels are experimental, so skim them.",
    },
    {
      kind: "read",
      title: "AI Engineering, chapter 6",
      url: "https://www.oreilly.com/library/view/ai-engineering/9781098166298/",
      source: "Chip Huyen",
      minutes: 120,
      why: "Read the RAG half of chapter 6 for a second, well-organized explanation of retrieval algorithms and how to optimize them. Leave the agents half for the agents course. This book is paid; skip it if you do not have access.",
      res: 4,
    },
    {
      kind: "read",
      title: "LLM Zoomcamp",
      url: "https://github.com/DataTalksClub/llm-zoomcamp",
      source: "DataTalks.Club",
      minutes: 1500,
      why: "A free companion course to run alongside this one. Do the RAG, vector search, evaluation and monitoring modules with their homework, at your own pace. You do not need to finish it before moving on.",
      res: 0,
    },
    {
      kind: "read",
      title: "Retrieval Augmented Generation course",
      url: "https://www.coursera.org/learn/retrieval-augmented-generation-rag",
      source: "DeepLearning.AI on Coursera",
      minutes: 1800,
      why: "Optional: a more guided alternative to the Zoomcamp. Pick one of the two, not both, and only if you want a full second course with graded assignments.",
      res: 10,
    },
  ],
  quiz: [
    {
      q: "A team has one 150-page policy manual that changes twice a year. All staff may read all of it, and it gets a few dozen questions a day. What should they try first?",
      options: [
        "Fine-tune a small model on the manual every time it changes",
        "Build hybrid retrieval with a reranker and parent-child chunks",
        "Put the whole manual in the prompt and cache that prefix",
        "Load the manual into a SQL database and generate queries",
      ],
      answer: 2,
      explain: "The manual is small, stable and open to everyone, so long context removes a whole class of retrieval errors for little effort. Hybrid retrieval would work, but it adds a system to maintain before anything shows it is needed. Fine-tuning stores facts badly and cannot cite them.",
    },
    {
      q: "Your assistant runs RAG over support tickets. Users ask “How many refund tickets did we get last week?” and get confident, wrong numbers. What is the right fix?",
      options: [
        "Give the model a tool that queries the ticket database",
        "Raise top-k from 10 to 50 so it sees more tickets",
        "Switch to an embedding model with more dimensions",
        "Ask the model to count the retrieved tickets step by step",
      ],
      answer: 0,
      explain: "Counting needs every matching record, and top-k retrieval returns a small sample by design. A query over the structured data gives the exact count. Raising k only gives a larger sample, and careful counting of an incomplete sample is still wrong.",
    },
    {
      q: "Answers about the pricing table are often wrong. You open a retrieved chunk and see “Basic 15 3 Pro 40 10” with no headers. Where is the fault?",
      options: [
        "In the reranker, which should have scored this chunk lower",
        "In generation, because the prompt does not mention tables",
        "In the embedding model, which cannot represent numbers",
        "In parsing, which cut the values off from headers",
      ],
      answer: 3,
      explain: "The right content was retrieved, but its meaning was lost at ingestion. Keep tables as Markdown or HTML, or write out rows with their headers. Nothing downstream can work out what 40 refers to.",
    },
    {
      q: "The chunk “Processed within 14 days.” sits under the headings Refunds and EU customers. A search for “EU refund time” misses it. What is the cheapest useful change?",
      options: [
        "Add 50% overlap between neighboring chunks",
        "Prepend the title and heading path to each chunk",
        "Cut the chunks to half their current size",
        "Fine-tune the embedding model on refund questions",
      ],
      answer: 1,
      explain: "The words that make the chunk findable are in its headings, so put them into the indexed text. Overlap copies neighboring sentences, which may not include the headings. Smaller chunks would carry even less context.",
    },
    {
      q: "With 150-token chunks, search finds the right passage but answers miss conditions stated two sentences later. With 1,000-token chunks, search starts to miss passages. What fits best?",
      options: [
        "Index small chunks, and send their parent sections",
        "Keep large chunks, and lower the model's temperature",
        "Settle on 575 tokens, the midpoint of the two sizes you tried",
        "Index whole documents, so that no condition is ever cut off",
      ],
      answer: 0,
      explain: "Parent-child chunking gives each job its own size: small for matching, large for reading. A middle size is a guess that may be mediocre at both, and whole documents make the embeddings even blurrier.",
    },
    {
      q: "Which need is the best reason to consider fine-tuning instead of RAG?",
      options: [
        "Product facts change every week and must stay current",
        "Each answer must link to the paragraph that supports it",
        "Replies miss a strict house style despite good prompts",
        "Each customer may only see answers drawn from their own files",
      ],
      answer: 2,
      explain: "Fine-tuning shapes behavior, such as style and format. Changing facts, citations and per-customer permissions all need evidence that is fetched at question time, which is what retrieval provides.",
    },
  ],
};

const c2: LessonChapter = {
  id: "c2",
  title: "Embeddings and vector search",
  summary: "Choose an embedding model, understand the indexes that make search fast, and pick a store you can live with.",
  topics: [3, 4],
  outcomes: [
    "Shortlist embedding models and test them on your own questions",
    "Estimate vector storage and shrink it with truncation or quantization",
    "Explain HNSW, IVF and PQ, and tune recall against latency",
    "Choose between pgvector and a dedicated vector database",
  ],
  steps: [
    {
      kind: "lesson",
      title: "Embeddings: how they work and how to choose one",
      minutes: 7,
      body: [
        { p: "An embedding model turns text into a vector, which is a list of numbers. It is trained so that texts with similar meaning get vectors that point in similar directions. You embed every chunk once, when you index. You embed each question when it arrives. Then you return the chunks whose vectors are closest to the question's vector." },
        { p: "Closeness is usually **cosine similarity**, which compares the direction of two vectors and ignores their length. If you scale every vector to length one, cosine similarity is the same as the dot product, which is quick to compute." },
        {
          code: String.raw`from sentence_transformers import SentenceTransformer

model = SentenceTransformer("sentence-transformers/all-MiniLM-L6-v2")  # small baseline
chunks = [
    "Refunds for EU customers are processed within 14 days.",
    "To rotate an API key, open Settings, then Security.",
]
doc_vectors = model.encode_document(chunks, normalize_embeddings=True)
query_vectors = model.encode_query(["money back time in Europe"], normalize_embeddings=True)

print(model.similarity(query_vectors, doc_vectors))   # one row per query`,
          lang: "python",
        },
        { p: "In this example the question shares no keyword with the refund chunk, yet that chunk should score well above the other. This is the strength of embeddings: they match meaning. Their weakness follows from the same design. The question and the chunk are encoded separately, so the model never compares them word by word. It is good at “same topic” and weaker at “actually answers this”." },
        { h: "Choosing a model" },
        { p: "The MTEB leaderboard compares embedding models on many tasks. Look at the **retrieval** scores, not the overall average, which also includes tasks such as classification. Then filter by what you can actually use:" },
        {
          ul: [
            "**Language.** If people ask in Spanish about English documents, you need a model trained to match across languages.",
            "**Input length.** It must be longer than your chunks.",
            "**Cost and hosting.** A hosted API is easy, charges per token, and sends your text to a provider. An open model keeps data in-house, and you run it.",
            "**License and domain.** Code, law and medicine can favor specialized models.",
          ],
        },
        { p: "Take the best three or four and test them on your own labeled questions. Public benchmarks are not your corpus, and a small lead there can vanish or reverse on your data." },
        { h: "Dimensions and cost" },
        { p: "Storage is simple arithmetic. One million chunks, times 1,024 dimensions, times four bytes per number, is about four gigabytes before the index itself. Two methods shrink this." },
        {
          ul: [
            "**Matryoshka truncation.** Some models are trained so that the first dimensions carry the most information. You can keep the first 256 of 1,024 numbers, rescale to length one, and lose only some quality. Only do this with models trained for it.",
            "**Quantization.** Store each number in one byte, or even one bit, instead of four bytes. A common pattern is to search the compressed vectors, then rescore the best candidates with the full ones.",
          ],
        },
        { tip: "Never mix vectors from two models in one index. Their spaces are unrelated, so the similarity numbers mean nothing. Changing models means embedding the whole corpus again. Also read the model card: many models expect a prefix or instruction on queries, and skipping it quietly lowers quality." },
        { key: "Use MTEB retrieval scores to build a shortlist, pick the winner by recall on your own questions, and cut storage with Matryoshka truncation or quantization only after measuring what it costs you." },
      ],
    },
    {
      kind: "read",
      title: "MTEB leaderboard",
      url: "https://huggingface.co/spaces/mteb/leaderboard",
      source: "Hugging Face",
      minutes: 30,
      why: "Go to the retrieval results and write down three candidates: one small open model, one large open model and one hosted API. Note dimensions and maximum input length for each. Ignore the overall average.",
      res: 6,
    },
    {
      kind: "read",
      title: "Sentence Transformers",
      url: "https://sbert.net/",
      source: "SBERT docs",
      minutes: 60,
      why: "Read the quickstart, the semantic search page and the retrieve-and-rerank page. Run the first example yourself. Skip the training and fine-tuning sections for now; come back when evals show that a general model is not enough.",
      res: 5,
    },
    {
      kind: "lesson",
      title: "Vector indexes: HNSW, IVF and PQ",
      minutes: 7,
      body: [
        { p: "The simplest vector search compares the question with every stored vector. This is called flat or exact search. It never misses, and for tens of thousands of vectors it is often fast enough. You may not need an index at all." },
        { p: "With millions of vectors, comparing everything gets slow. An **approximate nearest neighbor** index looks at only a small part of the data. It is much faster, and it sometimes misses a true neighbor. Everything below is about that exchange between recall and speed." },
        { h: "HNSW: a road network" },
        { p: "HNSW links each vector to some of its near neighbors, in several layers. The top layer is sparse, like motorways. The bottom layer holds every vector, like local streets. A search starts at the top, moves toward the question, then drops down a layer and refines. Three settings matter." },
        {
          ul: [
            "`m` is the number of links per vector. More links give better recall and use more memory.",
            "`ef_construction` is how hard the index works while building. Higher gives a better graph and a slower build.",
            "`ef_search` is how many candidates a query keeps in view. Higher gives better recall and slower queries. You can change it without rebuilding, so tune it first.",
          ],
        },
        { p: "HNSW is the usual default. It is fast with high recall and accepts new vectors easily. It costs memory, and large builds are slow." },
        { h: "IVF and PQ: clusters and compression" },
        { p: "IVF groups the vectors into clusters. A query searches only the few clusters nearest to it, and a setting often called `probes` says how many. It builds faster and uses less memory than HNSW, but it needs existing data to form the clusters, and a neighbor just over a cluster border can be missed." },
        { p: "Product quantization, or PQ, is compression. It cuts each vector into pieces and replaces each piece with the code of a similar, pre-learned piece. Four kilobytes can become a few dozen bytes. Distances become approximate, so you normally rescore the top results with the original vectors." },
        { h: "Measure it" },
        { p: "Here is the test. Take 200 real questions. Find the true top ten for each with exact search. Run the same questions through your index and count how many of the true ten come back. If the average is 9.8 of 10, your index recall is 98 percent. Raise `ef_search` until the recall stops improving or the latency is too high." },
        { p: "Note that index recall is not answer quality. It only says that the index agrees with exact search. Exact search with a weak embedding model is still weak." },
        { h: "Filters make it harder" },
        { p: "Real queries carry conditions, such as one customer or one product. If the engine searches first and filters after, a strict filter can remove almost everything: you ask for ten results and get one. Engines handle this in different ways. Qdrant plans its graph search around indexed filter fields. In pgvector, an ordinary index on the filter column gives exact search over a small matching set, and iterative scans keep looking until enough rows pass. The version matters here, because older pgvector releases need iterative scans switched on." },
        { tip: "Test your strictest filter, not just the average query. The smallest customer in a shared index is the one most likely to get missing results, and that failure raises no error." },
        { key: "HNSW is the fast, accurate default, IVF and PQ save memory and build time, and you should check any approximate index by comparing it with exact search on your own queries, including filtered ones." },
      ],
    },
    {
      kind: "video",
      title: "HNSW for Vector Search Explained and Implemented with Faiss (Python)",
      youtubeId: "QvKMwLjdK-s",
      channel: "James Briggs",
      minutes: 35,
      why: "Watch how the layers are built and how a query moves down through them. Focus on what each parameter does to recall, speed and memory. You do not need to memorize the Faiss code.",
    },
    {
      kind: "read",
      title: "Pinecone Learn",
      url: "https://www.pinecone.io/learn/",
      source: "Pinecone",
      minutes: 150,
      why: "Read the articles on vector indexes: flat, IVF, HNSW and product quantization. Draw each index from memory afterwards. Skip the product tutorials. The site also covers hybrid search and rerankers, which come next.",
      res: 2,
    },
    {
      kind: "lesson",
      title: "Choosing where to keep your vectors",
      minutes: 5,
      body: [
        { p: "Most vector stores now offer the same core: approximate search, metadata filters and some form of hybrid search. So choose by how the system fits your team and your data, not by the longest feature list." },
        {
          ul: [
            "**pgvector** is an extension for Postgres. Vectors sit next to your other data, so joins, transactions, backups and access rules all still work. It supports HNSW and IVFFlat indexes. For many products it is all you need.",
            "**Qdrant** is an open-source vector database that you can host or rent. It is strong at filtering, at combining dense and sparse vectors in one query, and at serving many tenants.",
            "**Pinecone** is fully managed. You run no servers, and you accept a vendor and its pricing.",
            "**Weaviate** is open source with a managed option, and has keyword and hybrid search built in.",
            "**LanceDB** runs inside your program and stores data in files, a little like SQLite. It suits local apps, notebooks and mixed text and image data.",
          ],
        },
        { h: "What it looks like in Postgres" },
        {
          code: String.raw`CREATE EXTENSION IF NOT EXISTS vector;

CREATE TABLE chunks (
  id         bigserial PRIMARY KEY,
  doc_id     text NOT NULL,
  team_id    text NOT NULL,
  content    text NOT NULL,
  embedding  vector(384)
);

CREATE INDEX ON chunks (team_id);
CREATE INDEX ON chunks USING hnsw (embedding vector_cosine_ops);

-- <=> is cosine distance, so smaller means closer
SELECT id, content, 1 - (embedding <=> $1) AS similarity
FROM chunks
WHERE team_id = $2
ORDER BY embedding <=> $1
LIMIT 10;`,
          lang: "sql",
        },
        { p: "The query reads like normal SQL: filter by team, order by distance, take ten. The distance function in the query must match the one in the index. If the index was built for cosine distance and you sort by another distance, Postgres ignores the index and scans the table." },
        { h: "Three worked decisions" },
        {
          ul: [
            "A startup keeps its app in Postgres and has one million chunks with per-team permissions. Choose pgvector. The permission tables are already there, and there is no second system to keep in sync.",
            "A platform serves thousands of customers with heavy traffic, strict filters and hybrid search on every query. A dedicated store such as Qdrant, Weaviate or Pinecone is worth its extra operations.",
            "A desktop app indexes the files on one laptop. An embedded store such as LanceDB avoids a server.",
          ],
        },
        { p: "Notice the cost that a separate database hides. Your source of truth lives in one place and your vectors in another, so every edit, deletion and permission change has to reach both." },
        { tip: "Hide the store behind one small function, such as `search(query, filters, k)`. Then you can compare two stores on your own questions, and swap them later without touching the rest of the app." },
        { key: "Start with the store that fits what you already run, which is often pgvector, and move when a measured need such as scale, filtering or isolation forces you to." },
      ],
    },
    {
      kind: "read",
      title: "pgvector",
      url: "https://github.com/pgvector/pgvector",
      source: "pgvector",
      minutes: 45,
      why: "Read Getting Started, HNSW, Filtering, Multitenancy and Hybrid Search in the README. Create a table and run one query with EXPLAIN to see whether the index is used. Treat the rest as reference.",
      res: 7,
    },
    {
      kind: "practice",
      ex: 1,
      title: "Chunking ablation: three strategies, two sizes",
      brief: "Score six chunking setups on the same questions, so you can defend your choice with a table instead of an opinion.",
      steps: [
        "Pick 50 to 200 documents you know well, such as an open-source project's docs in Markdown. Parse them to clean text.",
        "Write 40 questions. For each one, save the exact source passage that answers it, as a document id plus start and end characters. Do not save chunk ids, because they change with every setup.",
        "Implement three chunkers: fixed-size, recursive and heading-aware. Run each at about 200 and 600 tokens. That makes six setups.",
        "For each setup, embed the chunks with the same model and retrieve the top 5 per question using exact cosine search.",
        "Count a hit when the retrieved chunks contain the whole saved passage. Recall@5 is hits divided by questions.",
        "Also record the number of chunks and the average tokens sent per question. Put all of it in one table.",
        "Read five misses from the best and the worst setup, and write one sentence on why each failed.",
      ],
      check: [
        {
          q: "You labeled answers as character ranges in the source, not as chunk ids. What would have gone wrong with chunk ids?",
          options: [
            "Chunk ids would make recall@5 slower to compute for each setup",
            "The embedding model would have included the ids in the vectors",
            "Recall@5 could not be computed for questions with one answer",
            "Labels made for one setup would not apply to the other five",
          ],
          answer: 3,
          explain: "Each chunker cuts the text differently, so chunk 17 in one setup is different text in another. A source range stays fixed, and every setup can be scored against it.",
        },
        {
          q: "Your 600-token setup beats the 200-token one on recall@5. Which number in your table stops you from declaring it the winner right away?",
          options: [
            "The total number of chunks in each index",
            "The average tokens sent per question",
            "The number of documents in your corpus",
            "The embedding model's number of dimensions",
          ],
          answer: 1,
          explain: "Five chunks of 600 tokens give the model about three times as much text, so some of the win is simply reading more. Compare again at an equal token budget, for example top 15 small chunks against top 5 large ones.",
        },
        {
          q: "A teammate reruns your table, but with a new embedding model for the heading-aware rows only. Why can you not use the result?",
          options: [
            "Heading-aware chunks are incompatible with newer embedding models",
            "Recall@5 is only defined for a single embedding model",
            "The effects of chunking and the model are mixed",
            "The new model needs a different set of questions to be fair",
          ],
          answer: 2,
          explain: "An ablation changes one thing at a time. With two changes in the same rows, the effect of chunking is mixed with the effect of the model.",
        },
      ],
    },
  ],
  quiz: [
    {
      q: "You switch to a better embedding model and use it for new documents and for queries. Old documents keep their old vectors, which have the same dimensions. Old content stops appearing in results. Why?",
      options: [
        "The index needs a higher ef_search after a model change",
        "Vectors from the two models live in unrelated spaces",
        "The new model gives every vector a greater length",
        "Old vectors lose accuracy as the index grows",
      ],
      answer: 1,
      explain: "Equal dimensions do not make two models compatible. Comparing a new query vector with an old document vector gives a meaningless score. You must re-embed the whole corpus. Tuning ef_search only helps find neighbors within one valid space.",
    },
    {
      q: "Your HNSW index returns 88% of the true top ten found by exact search. Latency has room to grow, and you do not want to rebuild. What do you try first?",
      options: [
        "Raise ef_search",
        "Raise m",
        "Raise ef_construction",
        "Lower top-k",
      ],
      answer: 0,
      explain: "ef_search works at query time and trades speed for recall, which is the trade you can afford. Both m and ef_construction shape the graph when it is built, so changing them means a rebuild.",
    },
    {
      q: "Users search with a filter for one small customer. They ask for ten results and get one, although that customer has 400 matching chunks. What is the likely cause?",
      options: [
        "The embedding model ranks small customers lower",
        "Cosine distance cannot be combined with filters",
        "The engine searches first and filters afterwards",
        "The customer's chunks were quantized too strongly",
      ],
      answer: 2,
      explain: "The nearest candidates across all customers are found first, and the filter then removes nearly all of them. Use an engine or setting that applies the filter during search, or search the small filtered set exactly.",
    },
    {
      q: "Ten million vectors with 1,536 dimensions no longer fit in memory. The model was trained with Matryoshka learning. Which plan is the most sensible?",
      options: [
        "Keep 512 dimensions chosen at random from each vector",
        "Delete the half of the chunks that is retrieved least often",
        "Double the chunk size so there are half as many vectors",
        "Keep the first 512 dimensions, and re-measure recall",
      ],
      answer: 3,
      explain: "Matryoshka training puts the most important information in the first dimensions, so you can cut from the end. Random dimensions lack that property. Deleting or doubling chunks changes what can be found, which is a much riskier way to save memory.",
    },
    {
      q: "Model A leads model B by one point on the MTEB overall average. On your 80 labeled questions, B has recall@10 of 0.91 and A has 0.84. Which do you pick?",
      options: [
        "A, because MTEB covers far more queries than your test",
        "A, because the overall average predicts retrieval best",
        "B, because it does better on your own questions and corpus",
        "Neither, because two benchmarks that disagree are both invalid",
      ],
      answer: 2,
      explain: "The leaderboard is for building a shortlist. Its overall average mixes in tasks unrelated to retrieval, and its text is not yours. With 80 questions you should still check that the gap is not noise, but your own data is the better guide.",
    },
    {
      q: "An app stores its data and team permissions in Postgres, and has 800,000 chunks with moderate traffic. Which first choice is easiest to defend?",
      options: [
        "pgvector, since the data and permissions already live there",
        "A managed vector database, since Postgres cannot index vectors",
        "Flat files in memory, since every index loses some recall",
        "A graph database, since teams and documents are connected",
      ],
      answer: 0,
      explain: "pgvector supports HNSW and handles this scale, and keeping one database avoids syncing edits and permissions to a second system. The claim that Postgres cannot index vectors is false. Permissions between teams and documents do not call for a graph database.",
    },
  ],
};

const c3: LessonChapter = {
  id: "c3",
  title: "Keyword search, hybrid search and reranking",
  summary: "Combine exact-term and meaning-based search, then rerank the candidates so the best evidence comes first.",
  topics: [5, 6],
  outcomes: [
    "Explain BM25 and predict which queries it wins",
    "Merge keyword and vector results with reciprocal rank fusion",
    "Add a reranker and judge its lift against its latency",
  ],
  steps: [
    {
      kind: "lesson",
      title: "BM25: why keyword search still wins some queries",
      minutes: 6,
      body: [
        { p: "BM25 is a scoring formula from classic search engines. It needs no training and no GPU. It looks at which words of the question appear in each document, and it has been a hard baseline to beat for decades." },
        { h: "Three ideas" },
        {
          ul: [
            "**Rare words count more.** A match on “the” says nothing. A match on “E-4012” says a lot, because few documents contain it. This is called inverse document frequency.",
            "**Repetition helps, with a limit.** Five mentions of “refund” beat one, but fifty are not ten times better than five. The setting `k1` controls how soon extra mentions stop helping.",
            "**Long documents get a handicap.** They contain more words by chance. The setting `b` controls how strongly length is corrected.",
          ],
        },
        { p: "A document's score is the sum of these effects over all the words in the question. Common defaults are a `k1` between 1.2 and 2, and a `b` of 0.75. They are fine to start with." },
        { h: "Where each method fails" },
        { p: "Embeddings compress text into its general meaning. That is ideal for paraphrases and bad for exact strings. To an embedding model, error E-4012 and error E-4021 look almost the same. To BM25 they are two different words." },
        { p: "Compare two questions about one help article, titled “ERR_TOKEN_SKEW: device clock out of sync”." },
        {
          ul: [
            "“What does ERR_TOKEN_SKEW mean?” BM25 puts the article first, because almost nothing else contains that word. Vector search may return several general pages about login errors.",
            "“Why can't I sign in after changing the time on my phone?” This shares hardly any words with the article. BM25 has little to work with, while vector search connects phone time with device clock.",
          ],
        },
        { p: "So expect BM25 to win on product codes, error numbers, function names, people's names, clause numbers and new jargon. Expect vectors to win on descriptions, synonyms and questions in another language. Real traffic contains both kinds." },
        {
          code: String.raw`import re
from rank_bm25 import BM25Okapi

def tokenize(text: str) -> list[str]:
    # keep codes such as err_token_skew and e-4012 in one piece
    return re.findall(r"[a-z0-9]+(?:[_\-][a-z0-9]+)*", text.lower())

chunks = [
    "ERR_TOKEN_SKEW: the device clock is out of sync with the server.",
    "Reset your password from the sign-in page.",
    "E-4012: the uploaded file is larger than the plan allows.",
]
bm25 = BM25Okapi([tokenize(c) for c in chunks])
scores = bm25.get_scores(tokenize("what does ERR_TOKEN_SKEW mean?"))
print(chunks[scores.argmax()])`,
          lang: "python",
        },
        { h: "What it costs" },
        { p: "Almost nothing. A keyword index is small, quick to update and easy to explain: you can see which word caused a match. Its limits are just as clear. It does not know that “car” and “vehicle” are related, and a typo in a code finds nothing." },
        { tip: "The tokenizer decides what BM25 can match. If it splits E-4012 into “e” and “4012”, the rare word is gone. Print the tokens for ten of your own codes and names before you trust the index. And do not set a fixed score threshold, because BM25 scores are not comparable between questions." },
        { key: "BM25 rewards rare, exact words, so it finds the IDs, names and codes that embeddings blur together." },
      ],
    },
    {
      kind: "video",
      title: "The unreasonable effectiveness of BM25 for agentic search",
      youtubeId: "fZH97QHHYjY",
      channel: "AI Engineer",
      minutes: 18,
      why: "Jo Kristian Bergum, a search engineer, makes the case for BM25 when an agent writes the queries. Compare his reasons with the two example questions in the lesson.",
    },
    {
      kind: "lesson",
      title: "Hybrid search and reciprocal rank fusion",
      minutes: 6,
      body: [
        { p: "Hybrid search runs a keyword search and a vector search for the same question, then merges the two lists. Running both is easy. Merging them is the interesting part." },
        { h: "Why you cannot just add the scores" },
        { p: "For one question, BM25 might score its best match 18 and cosine similarity might score its best match 0.62. Add them, and the vector side hardly matters. For the next question the BM25 scores might top out at 4. The two scales have nothing in common, and one of them moves from question to question." },
        { h: "Use ranks instead" },
        { p: "Reciprocal rank fusion, or RRF, throws the scores away and keeps only the positions. In each list, a document earns one divided by its rank plus a constant. The constant is usually 60. A document that appears in both lists gets both amounts." },
        { p: "Work through an example. Document A is first for BM25 and eighth for vectors. It earns 1/61 plus 1/68, which is about 0.0311. Document B is first for vectors and missing from the BM25 list. It earns 1/61, about 0.0164. Document C is third in both. It earns 1/63 twice, about 0.0317. The merged order is C, then A, then B." },
        { p: "Look at what happened. C was never first, but two different methods agreed on it. The constant 60 causes this. It makes first place only a little better than third place, so agreement beats a single high position." },
        {
          code: String.raw`def rrf(rankings: list[list[str]], k: int = 60) -> list[str]:
    scores: dict[str, float] = {}
    for ranking in rankings:
        for rank, doc_id in enumerate(ranking, start=1):
            scores[doc_id] = scores.get(doc_id, 0.0) + 1 / (k + rank)
    return sorted(scores, key=scores.get, reverse=True)

print(rrf([["A", "x", "C"], ["B", "y", "C"]]))   # C comes first`,
          lang: "python",
        },
        { h: "The alternative: fuse scores" },
        { p: "You can also rescale each list's scores to between zero and one, then take a weighted average. The weight is often called alpha. In Weaviate, an alpha of one means vectors only, and zero means keywords only. This keeps information that RRF discards, such as a first result that is far ahead of the second. It also needs tuning, and one extreme score can distort the scale." },
        { p: "A sensible path is to start with RRF, because it needs almost no tuning. Try score fusion once you have an eval set that can show whether it is better. Many search engines and vector databases offer one or both. In Postgres, you can fuse full-text search and pgvector results in SQL." },
        { h: "When hybrid does not help" },
        { p: "If one side is much weaker for your traffic, its noise can push good results down. Say every question is a long paraphrase with no names or codes. Then plain vector search may win. Check per question type, not only the average, and give the weaker list less weight if you need to." },
        { tip: "Fuse long lists. Take about 50 results from each side, then merge, then cut. If you fuse two top-5 lists, a document that came sixth in both is lost, although it was one of the best candidates." },
        { key: "Hybrid search covers exact words and meaning together, and RRF merges the lists by rank, so you never have to compare scores on different scales." },
      ],
    },
    {
      kind: "read",
      title: "Hybrid search explained",
      url: "https://weaviate.io/blog/hybrid-search-explained",
      source: "Weaviate",
      minutes: 30,
      why: "Follow the worked fusion example with a pencil and check that you get the same order. Take away the difference between ranked fusion and score fusion, and what alpha does. Skip the product setup code.",
      res: 15,
    },
    {
      kind: "practice",
      ex: 0,
      title: "BM25, dense retrieval and RRF from scratch",
      brief: "Build the three pieces yourself on a small corpus. After this, no hybrid search setting will be a mystery.",
      steps: [
        "Take 300 to 1,000 chunks from a corpus you know. Write 30 questions with their relevant chunk ids: 15 that contain an exact code or name, and 15 paraphrases.",
        "Write BM25 with plain Python. For each word, use the weight ln(1 + (N − n + 0.5) / (n + 0.5)), where N is the number of chunks and n is how many contain the word. Use k1 = 1.5 and b = 0.75.",
        "Check your ranking against the `rank_bm25` package. The IDF formula differs a little, so compare the order and not the exact scores.",
        "Embed the chunks with a small Sentence Transformers model, normalize the vectors, and rank with a NumPy dot product.",
        "Write RRF with a constant of 60 and fuse the top 50 of each list.",
        "Report recall@5 for BM25, dense and hybrid. Split the results into exact-term and paraphrase questions.",
        "Set b to 0 and run BM25 again. Note which chunks move up.",
      ],
      check: [
        {
          q: "After you set b to 0, which chunks tended to move up in the BM25 ranking?",
          options: [
            "Chunks with the rarest query words",
            "Chunks close to the start of a document",
            "Longer chunks with more words in them",
            "Shorter chunks with fewer words in them",
          ],
          answer: 2,
          explain: "b controls length normalization. At 0 there is no handicap for length, so long chunks, which contain more matches by chance, gain. Rare words are handled by IDF, which b does not touch.",
        },
        {
          q: "Hybrid had lower recall@5 than dense alone, but only on your paraphrase questions. What is the most likely reason?",
          options: [
            "BM25 added weak matches that took top-5 places",
            "RRF works only when both lists are the same length",
            "Normalized vectors lose information in the fusion step",
            "The fusion constant should match the number of chunks",
          ],
          answer: 0,
          explain: "Paraphrases share few words with their source, so BM25's list is mostly noise, and RRF trusts both lists equally. Weight the BM25 list lower, or rerank after fusion. RRF does not need equal lengths, and it never sees the vectors.",
        },
        {
          q: "In your RRF code, a chunk ranks 2nd in both lists and another ranks 1st in one list only. Which one came out ahead?",
          options: [
            "The one ranked 1st, since first place always wins",
            "It depends on the BM25 score of the first one",
            "They tie, since both have the same best possible sum",
            "The one ranked 2nd twice, at about double the score",
          ],
          answer: 3,
          explain: "Two times 1/62 is about 0.032, and one time 1/61 is about 0.016. Agreement wins because the constant flattens the gap between top positions. Raw scores play no part in RRF.",
        },
      ],
    },
    {
      kind: "lesson",
      title: "Rerankers: retrieve wide, then sort carefully",
      minutes: 7,
      body: [
        { p: "An embedding model reads the question and the chunk separately. A **cross-encoder** reads them together, as one input, and returns a relevance score. Every word of the question can be weighed against every word of the chunk. So it notices things that a single vector blurs, such as a “not”, or which of two products the question is about." },
        { p: "The price is that nothing can be prepared in advance. The model must run once for every pair of question and chunk, while the user waits. For a million chunks that is hopeless. For a hundred it is practical." },
        { h: "Two stages" },
        {
          ol: [
            "**Retrieve wide.** BM25, vectors or both fetch 50 to 150 candidates. The goal is recall: is the right chunk in there somewhere?",
            "**Rerank.** The cross-encoder scores each candidate. You keep the top 5 to 20. The goal is precision: is the right chunk near the top?",
          ],
        },
        {
          code: String.raw`from sentence_transformers import CrossEncoder

reranker = CrossEncoder("cross-encoder/ms-marco-MiniLM-L6-v2")

query = "Can I get a refund after 30 days?"
candidates = [
    "Refunds are available within 30 days of purchase.",
    "After 30 days, refunds are not possible, but credit is.",
    "Your refund appears on your statement in 5 to 10 days.",
]
for hit in reranker.rank(query, candidates, top_k=2, return_documents=True):
    print(round(float(hit["score"]), 2), hit["text"])`,
          lang: "python",
        },
        { p: "All three candidates are about refunds and days, so their embeddings sit close together. Only one answers the question. That is the kind of difference a cross-encoder is built to judge." },
        { h: "Your options" },
        {
          ul: [
            "**Open cross-encoders** run on your own machine. Small ones are fast, and larger ones, such as the BGE rerankers, cover more languages and tend to judge better.",
            "**Hosted reranking APIs**, such as Cohere Rerank, take a question and a list of texts and return scores. There is no GPU to manage, but you pay per call and send your text out.",
            "**LLM rerankers** ask a general model to score or sort the candidates. You can explain in words what relevant means in your domain. They are usually the slowest and most expensive choice.",
          ],
        },
        { h: "What a reranker cannot do" },
        { p: "It can only reorder what it receives. Suppose the right chunk is among the top 100 candidates for 88 percent of your questions. Then 88 percent is the ceiling, and a perfect reranker cannot pass it. So read two numbers side by side. If recall@100 is high and recall@5 is low, the evidence is found but badly sorted, and a reranker should help. If recall@100 is also low, fix the first stage." },
        { p: "Latency grows with the number and the length of the candidates. Measure with your real chunk sizes, and look at the slowest five percent of requests as well as the average." },
        { tip: "Do not judge a reranker on three queries that you picked. Run the whole question set with and without it, and read the cases that got worse. A general reranker can misjudge specialist text, and you only see that in the losses." },
        { key: "Retrieve wide for recall and rerank for precision, and remember that the first stage's recall is the ceiling for everything after it." },
      ],
    },
    {
      kind: "read",
      title: "Rerankers and two-stage retrieval",
      url: "https://www.pinecone.io/learn/series/rag/rerankers/",
      source: "Pinecone",
      minutes: 30,
      why: "Focus on why a bi-encoder loses information and why a cross-encoder is too slow to run over everything. You should be able to explain both in an interview. Skim the product code.",
      res: 16,
    },
    {
      kind: "video",
      title: "RAG But Better: Rerankers with Cohere AI",
      youtubeId: "Uh9bYiVrW_s",
      channel: "James Briggs",
      minutes: 24,
      why: "Watch how the order of real results changes before and after reranking. The libraries in the code have moved on since it was recorded, so follow the idea and not the exact calls.",
    },
    {
      kind: "practice",
      ex: 2,
      title: "Add a cross-encoder reranker and measure the lift",
      brief: "Put a reranker behind your hybrid search and find out what it buys you and what it costs.",
      steps: [
        "Start from your hybrid search and its 30 or more labeled questions. Retrieve the top 100 candidates per question.",
        "Record the baseline: recall@5, mean reciprocal rank (the average of 1 divided by the rank of the first relevant result), and recall@100.",
        "Rerank the candidates with `cross-encoder/ms-marco-MiniLM-L6-v2`, then compute recall@5 and reciprocal rank again.",
        "Repeat with 20, 50 and 100 candidates. Record the median and the slowest 5% of the added latency each time.",
        "Try one stronger reranker, either a larger open model or a hosted API.",
        "Read five questions where reranking made the result worse. Write down why.",
      ],
      check: [
        {
          q: "Which number from your baseline sets the highest recall@5 the reranker could possibly reach?",
          options: [
            "Baseline recall@5 before any reranking",
            "Recall@100 of the candidate list",
            "Mean reciprocal rank of the hybrid search",
            "The top score that the cross-encoder gives",
          ],
          answer: 1,
          explain: "The reranker only reorders its 100 candidates. If the right chunk is not among them, it cannot appear in the top 5. Baseline recall@5 is the number you hope to beat, not the limit.",
        },
        {
          q: "You went from 20 to 100 candidates. What pattern should your table show?",
          options: [
            "Latency stays flat and recall@5 rises five times",
            "Latency falls because larger batches are cheaper",
            "Recall@5 falls since the ceiling gets lower",
            "Latency rises clearly while recall@5 gains flatten",
          ],
          answer: 3,
          explain: "Each candidate is another pair to score, so the time goes up. The ceiling rises too, but most relevant chunks are already in the first few dozen, so the gains shrink. Your chosen setting is where the extra wait stops paying.",
        },
      ],
    },
  ],
  quiz: [
    {
      q: "Users search for part numbers such as XJ-2201-B. Vector search returns parts with similar numbers, but not the right one. What should you add?",
      options: [
        "A vector index with a higher ef_search setting",
        "An embedding model with many more dimensions",
        "A BM25 index that keeps part numbers whole",
        "A larger chunk size with more overlap",
      ],
      answer: 2,
      explain: "An exact string needs exact matching, and a tokenizer that keeps it in one piece. A higher ef_search finds the nearest vectors more reliably, but the nearest vectors are the wrong parts here.",
    },
    {
      q: "A colleague ranks results by BM25 score plus cosine similarity. The results look identical to BM25 alone. Why?",
      options: [
        "BM25 scores are much larger, so they swamp the cosine values",
        "Cosine similarity is always the same for every chunk in an index",
        "Adding scores needs both lists to have exactly the same documents",
        "BM25 already contains the semantic signal that cosine would add",
      ],
      answer: 0,
      explain: "A BM25 score can be 15 while cosine similarity stays below 1, so the sum follows BM25. Use RRF, which only looks at ranks, or rescale both lists before adding.",
    },
    {
      q: "Your hybrid search has recall@100 of 0.94 and recall@5 of 0.58. Which change is most likely to pay off?",
      options: [
        "Embed the corpus again with a model that ranks higher on MTEB",
        "Rerank the candidates with a cross-encoder",
        "Increase the number of candidates to 500",
        "Rewrite the generation prompt",
      ],
      answer: 1,
      explain: "The evidence is found but sorted badly, which is the case rerankers are made for. With 94% already in the candidates, fetching 500 adds little. The prompt cannot fix evidence that is not sent.",
    },
    {
      q: "You add a reranker and recall@5 does not move. Recall@5 is 0.61 and the first stage passes it 8 candidates, with recall@8 of 0.63. What now?",
      options: [
        "Give up on reranking, since this corpus does not suit it",
        "Fine-tune the reranker on your labeled questions",
        "Send all 8 candidates to the model instead of 5",
        "Pass many more candidates to the reranker",
      ],
      answer: 3,
      explain: "With 8 candidates the ceiling is 0.63, so there was almost nothing to gain. Retrieve 50 to 100 and test again before you judge or train the reranker.",
    },
    {
      q: "Why not skip the first stage and run the cross-encoder over all two million chunks?",
      options: [
        "Cross-encoders judge relevance worse than embeddings on large corpora",
        "Cross-encoders only accept inputs that BM25 has already scored",
        "It must score every pair at question time, which is far too slow",
        "Its scores would be too large to be compared with each other",
      ],
      answer: 2,
      explain: "The question is part of the input, so no score can be computed in advance. Two million model runs per question is not workable. Quality per pair is better than with embeddings, not worse.",
    },
    {
      q: "A live chat has 300 ms left for reranking. A nightly legal research report has minutes. Which pairing makes sense?",
      options: [
        "LLM reranker for both, for consistent rankings",
        "Small cross-encoder for chat, LLM reranker for the report",
        "LLM reranker for chat, small cross-encoder for the report",
        "No reranker for either, and a larger top-k instead",
      ],
      answer: 1,
      explain: "Match the cost to the budget. A small cross-encoder can score a few dozen chunks quickly. The report can afford a slower model with written instructions about what counts as relevant. Both choices should still be checked on an eval set.",
    },
  ],
};

const c4: LessonChapter = {
  id: "c4",
  title: "Better queries and contextual retrieval",
  summary: "Fix the two sides of a failed search: the question the user typed and the chunk that lost its context.",
  topics: [7, 8],
  outcomes: [
    "Turn follow-ups and vague questions into searchable queries",
    "Choose between multi-query, HyDE, decomposition, routing and filters",
    "Add document context to chunks and measure whether it was worth it",
  ],
  steps: [
    {
      kind: "lesson",
      title: "Rewriting the question before you search",
      minutes: 7,
      body: [
        { p: "People do not type search queries. They write “and for the Pro plan?”, paste an error log, or ask three things at once. Your search engine receives exactly that, unless you step in. Query handling turns what the user wrote into what the search needs." },
        { h: "Make follow-ups stand alone" },
        { p: "In a chat, the question “and for the Pro plan?” has no topic. Its topic is in the previous turn. Ask a small, fast model to rewrite the latest message as a complete question, using the conversation: “What is the refund period for the Pro plan?” In a chat product, do this first. It is cheap, and without it many follow-ups cannot work at all." },
        {
          code: String.raw`import anthropic

client = anthropic.Anthropic()

def standalone_query(history: str, message: str) -> str:
    response = client.messages.create(
        model="claude-haiku-5-5",
        max_tokens=1024,
        messages=[{
            "role": "user",
            "content": (
                f"<conversation>\n{history}\n</conversation>\n"
                f"<latest_message>{message}</latest_message>\n\n"
                "Rewrite the latest message as one standalone search query. "
                "Copy names, codes and numbers exactly. Output only the query."
            ),
        }],
    )
    # the reply may contain thinking blocks, so pick out the text
    return "".join(b.text for b in response.content if b.type == "text").strip()`,
          lang: "python",
        },
        { h: "Three more techniques" },
        {
          ul: [
            "**Multi-query.** Ask the model for three to five different wordings, search with each, and merge the lists with RRF. This helps when questions are vague, because each wording reaches different chunks.",
            "**HyDE**, short for hypothetical document embeddings. Ask the model to write a made-up answer, then search with that text instead of the question. An answer tends to look more like your documents than a short question does. The made-up facts do not matter, because you only use the text to search and then throw it away.",
            "**Decomposition.** Split “Compare the refund rules of Basic and Pro” into two questions, search for each, and answer from both results. One search for the combined question often returns chunks about only one of the plans.",
          ],
        },
        { h: "Choosing between them" },
        { p: "Let the failure decide. Suppose you read thirty failed questions. If most are follow-ups, rewrite them. If most are comparisons, decompose them. If users say “it's broken” where your docs say “service degradation”, try multi-query or HyDE. Add one technique, measure the type of question it targets, and keep it only if that type improves." },
        { p: "HyDE has a special risk. If the model knows nothing about your product, its made-up answer may describe somebody else's, and then your search goes looking for that. It is also a poor fit for questions that contain an exact code, where plain keyword search is already right." },
        { p: "Each technique puts a model call in front of the search, so the user waits longer for every answer. Multi-query adds more searches as well." },
        { tip: "A rewrite can quietly damage a good question, for example by dropping an error code. Keep the original, search with both, and log both. When an answer is wrong, the rewritten query is one of the first things to read." },
        { key: "Make follow-ups stand alone first, then add multi-query, HyDE or decomposition only for the kinds of question where you measured a gain." },
      ],
    },
    {
      kind: "lesson",
      title: "Routing, filters and query segments",
      minutes: 6,
      body: [
        { p: "Some questions should not go to your document index at all. Others should only search a small part of it. Deciding this before the search is often worth more than a better search." },
        { h: "Routing" },
        { p: "A router looks at the question and picks where it goes: product docs, API reference, a database tool for numbers, or a polite refusal. It can be a small model call with a fixed list of choices, a trained classifier, or a few plain rules. A wrong route is a quiet failure, because the search works perfectly in the wrong place. So log the route, and include it in your evals." },
        { h: "Turn conditions into filters" },
        { p: "Consider “How do I configure webhooks in version 3?” Your docs cover versions 2, 3 and 4, and the three webhook pages are nearly identical. Vector search cannot reliably tell them apart, because one digit hardly changes the meaning. A metadata filter on version 3 settles it every time." },
        { p: "Ask a model to pull such conditions out of the question into a fixed structure. Then check the values before you use them." },
        {
          code: String.raw`from datetime import date
from pydantic import BaseModel

class Filters(BaseModel):
    version: str | None = None
    region: str | None = None
    updated_after: date | None = None

KNOWN_VERSIONS = {"2", "3", "4"}

def clean(raw_json: str) -> dict:
    """raw_json is the model's structured output for this schema."""
    filters = Filters.model_validate_json(raw_json)
    if filters.version not in KNOWN_VERSIONS:
        filters.version = None        # never filter on a value that does not exist
    return filters.model_dump(exclude_none=True)

print(clean('{"version": "3"}'))      # {'version': '3'}
print(clean('{"version": "three"}'))  # {}`,
          lang: "python",
        },
        { p: "Filters are exact, and that is also their danger. A wrong one hides the right answer completely. If a filtered search finds little, you can try again without the filter, as long as the answer says that it may come from another version. Never loosen a permission filter in this way." },
        { h: "Find out what people ask" },
        { p: "An average score hides the truth. Jason Liu recommends that you group real questions into segments, then look at the volume and the success rate of each. Here is a small example." },
        {
          ul: [
            "How-to questions: 60 percent of traffic, 88 percent answered well.",
            "Questions about a version or a date: 25 percent of traffic, 35 percent answered well.",
            "Account questions: 15 percent of traffic, 10 percent answered well.",
          ],
        },
        { p: "The average says the system is mediocre. The segments say what to do. Add a version filter for the second group. Give the third group a tool that looks up the account, because no document contains the answer. The first group needs nothing, so a better embedding model would mostly improve what already works." },
        { tip: "Do not design ten routes before launch. Ship one good index, log the questions, and add a route or a filter when a real segment needs it." },
        { key: "Send each question to the right source, turn its conditions into checked filters, and let segments of real traffic tell you what to build next." },
      ],
    },
    {
      kind: "lesson",
      title: "Contextual retrieval: give chunks their context back",
      minutes: 7,
      body: [
        { p: "Splitting a document damages it. Take a chunk that says “Revenue grew by 3% over the previous quarter.” Which company? Which quarter? The document says so, ten pages earlier. The chunk does not. A search for “ACME revenue growth, second quarter 2023” has nothing to match, with keywords or with vectors." },
        { p: "Contextual retrieval, which Anthropic published in 2024, repairs this while indexing. You give a model the whole document and one chunk, and ask for a short note that places the chunk in the document. The note is usually 50 to 100 tokens. You put it in front of the chunk, then index the combined text." },
        { p: "The chunk now reads: “From ACME's filing for the second quarter of 2023, on financial results. Revenue grew by 3% over the previous quarter.” The company and the quarter are there to be found." },
        { p: "Use the combined text for **both** indexes. Anthropic calls the two halves contextual embeddings and contextual BM25. The note adds meaning for the vectors, and it adds exact words, such as ACME, for the keyword index." },
        {
          code: String.raw`import anthropic

client = anthropic.Anthropic()

def contextualize(document: str, chunk: str) -> str:
    response = client.messages.create(
        model="claude-haiku-5-5",
        max_tokens=1024,
        messages=[{
            "role": "user",
            "content": [
                {
                    "type": "text",
                    "text": f"<document>\n{document}\n</document>",
                    "cache_control": {"type": "ephemeral"},  # reused for the next chunks
                },
                {
                    "type": "text",
                    "text": (
                        f"<chunk>\n{chunk}\n</chunk>\n\n"
                        "In one or two sentences, say where this chunk fits in the "
                        "document, so that search can find it. Output only that."
                    ),
                },
            ],
        }],
    )
    note = "".join(b.text for b in response.content if b.type == "text").strip()
    return f"{note}\n\n{chunk}"`,
          lang: "python",
        },
        { h: "Why caching makes it affordable" },
        { p: "A document with 40 chunks is sent 40 times. With prompt caching, the first call stores the document and the next 39 read it at a small fraction of the normal input price. Process one document at a time, so that its cache stays warm. If you run chunks in parallel, let the first call start to answer before you send the others, because the cache is not ready until then." },
        { h: "What it gained" },
        { p: "Anthropic measured how often the right chunk was missing from the top 20. The baseline was 5.7 percent. Contextual embeddings cut it to 3.7, contextual BM25 on top cut it to 2.9, and a reranker on top of both cut it to 1.9. That is 67 percent fewer failures in total. These are their datasets, and the baseline was already strong, so measure your own." },
        { h: "When to use it" },
        {
          ul: [
            "It helps most when chunks lean on distant context: filings, contracts, long reports, code.",
            "It helps least when each chunk already explains itself, such as FAQ entries.",
            "It makes indexing slower and more expensive, and an edited document needs new notes.",
            "The notes can be wrong. Read a sample.",
          ],
        },
        { tip: "Try the free version first: put the title and heading path in front of every chunk. If that closes most of the gap, you may not need a model call per chunk. Always store the original text too, because citations should show the source and not your note." },
        { key: "Contextual retrieval adds a short, document-aware note to each chunk before embedding and BM25 indexing, so a chunk can still be found after it leaves its document." },
      ],
    },
    {
      kind: "read",
      title: "Introducing Contextual Retrieval",
      url: "https://www.anthropic.com/research/contextual-retrieval",
      source: "Anthropic",
      minutes: 45,
      why: "Read all of it. Note what each layer adds to the failure rate, and the advice on chunk boundaries, number of chunks and custom prompts. The exact cost figure is from 2024, so recalculate it with current prices.",
      res: 1,
    },
    {
      kind: "video",
      title: "The Best RAG Technique Yet? Anthropic's Contextual Retrieval Explained!",
      youtubeId: "tmiBae2goJM",
      channel: "Prompt Engineering",
      minutes: 16,
      why: "A second walk through the same method, with the pipeline drawn out. Watch it if the order of the steps (add context, index, fuse, rerank) is not yet clear.",
    },
    {
      kind: "read",
      title: "Contextual retrieval cookbook: contextual embeddings, BM25 hybrid and reranking",
      url: "https://github.com/anthropics/claude-cookbooks/blob/main/capabilities/contextual-embeddings/guide.ipynb",
      source: "Anthropic cookbook",
      minutes: 90,
      why: "Run the notebook up to the contextual embeddings results, and read how it reports cache savings. For the hybrid part you can use rank_bm25 instead of Elasticsearch. Keep it open for the exercise below.",
      res: 14,
    },
    {
      kind: "practice",
      ex: 3,
      title: "Implement contextual retrieval and measure the lift",
      brief: "Add context notes to your own chunks, and compare them with the free alternative.",
      steps: [
        "Reuse your corpus and labeled questions. Record recall@5 and recall@20 for your current hybrid search.",
        "Build the free alternative: put the document title and heading path in front of each chunk, and index again.",
        "Generate a context note per chunk with a small model. Cache the document, and process one document at a time.",
        "Log `cache_creation_input_tokens`, `cache_read_input_tokens` and `input_tokens` from every response, and work out the total cost.",
        "Rebuild both the vector index and the BM25 index from the note plus the chunk.",
        "Compare plain, heading path and context notes in one table, including the indexing cost.",
        "Read ten notes and mark any that are wrong. Then find three questions that changed from a miss to a hit.",
      ],
      check: [
        {
          q: "For one document with 30 chunks, what should the usage fields show when caching works?",
          options: [
            "A cache write on each call and reads on none",
            "A cache write on the first call and reads after it",
            "Cache reads on each call, including the first one",
            "Equal amounts of cache writes and reads per call",
          ],
          answer: 1,
          explain: "The first call stores the document, and later calls read it. If every call writes, something before the cache point changes between calls, or the calls all started before the first entry was ready.",
        },
        {
          q: "Plain chunks reached recall@5 of 0.70, heading paths 0.79, and context notes 0.80. What would you ship?",
          options: [
            "Context notes, because they have the top recall score",
            "Plain chunks, because both of the gains look like noise",
            "All three together, merged with reciprocal rank fusion",
            "Heading paths, unless the last point matters to a segment",
          ],
          answer: 3,
          explain: "Heading paths are free and give nearly the whole gain. One extra point, perhaps a single question in a small set, rarely pays for a model call per chunk. Check the segments first, because the notes may matter a lot for one type of question.",
        },
      ],
    },
  ],
  quiz: [
    {
      q: "Your chat assistant answers first questions well. Follow-ups such as “what about on Android?” return unrelated pages. What do you add first?",
      options: [
        "A rewrite of follow-ups into full questions",
        "A cross-encoder that reranks more candidates",
        "A HyDE step that writes a made-up answer first",
        "A separate index that holds only Android pages",
      ],
      answer: 0,
      explain: "The search never sees the topic, because it is in the previous turn. Rewriting with the conversation puts it back. A reranker and HyDE would get the same incomplete question.",
    },
    {
      q: "In which case is HyDE most likely to make results worse?",
      options: [
        "Short everyday questions over long technical manuals",
        "Questions that use other words than the documents do",
        "Questions about a product unknown to the model",
        "Questions whose answers are spread over long paragraphs",
      ],
      answer: 2,
      explain: "The made-up answer steers the search. If the model has to invent the product, the text can point at the wrong documents. The other cases are where an answer-shaped query tends to help.",
    },
    {
      q: "Users ask about “version 3” and often get the nearly identical page for version 4. What fixes this reliably?",
      options: [
        "Repeat “version 3” several times in the query text",
        "Extract the version and apply it as a metadata filter",
        "Use an embedding model with more dimensions",
        "Generate five query variants and fuse the results",
      ],
      answer: 1,
      explain: "Two pages that differ by one digit have almost equal embeddings, so similarity cannot separate them dependably. A filter is exact. Check the extracted version against the ones that exist, so that a bad value does not hide everything.",
    },
    {
      q: "You generate context notes for chunks but use them only for the embeddings, and keep BM25 on the original text. What do you lose?",
      options: [
        "Nothing, since BM25 cannot use generated text",
        "The ability to show users the original passage",
        "The cache savings made while writing the notes",
        "Keyword matches on names that only the notes contain",
      ],
      answer: 3,
      explain: "If a chunk says “the company” and its note says ACME, only the contextual BM25 index can match the word ACME. Anthropic's results improved further when both indexes used the context.",
    },
    {
      q: "Segments of your traffic: how-to (60%, 88% good), dates and versions (25%, 35% good), small talk (15%, 90% good). Where do you invest next?",
      options: [
        "How-to, because it has the most traffic",
        "Small talk, because it is the easiest to perfect",
        "Dates and versions, because most failures are there",
        "All three equally, to raise the average steadily",
      ],
      answer: 2,
      explain: "Multiply volume by failure rate. Dates and versions lose about 16 points of all traffic, how-to loses about 7, and small talk loses under 2. This segment also has a clear fix, which is metadata filters.",
    },
    {
      q: "“Is Pro or Basic cheaper per seat, and do both include SSO?” Retrieval returns five chunks about Pro only. Which technique targets this?",
      options: [
        "Decompose it, and search for each part",
        "Shrink the chunks, and search once",
        "Raise the fusion constant in RRF",
        "Filter results to the Pro plan",
      ],
      answer: 0,
      explain: "One question holds several needs, and a single search settled on one of them. Separate searches for Basic, Pro and SSO bring evidence for each. A filter on Pro would make the problem worse.",
    },
  ],
};

const c5: LessonChapter = {
  id: "c5",
  title: "Grounded answers and RAG evals",
  summary: "Make answers cite their evidence or admit a gap, then measure retrieval and generation separately.",
  topics: [9, 10],
  outcomes: [
    "Write grounded prompts with citations and a working “I don't know”",
    "Decide how much context to send, and when long context beats RAG",
    "Compute recall@k, MRR and nDCG, and judge answers for faithfulness",
    "Trace a wrong answer to the exact stage that failed",
  ],
  steps: [
    {
      kind: "lesson",
      title: "Grounding, citations and “I don't know”",
      minutes: 7,
      body: [
        { p: "Retrieval has done its job and the evidence is in the prompt. Now the model has to use it. A grounded answer does three things: it says only what the sources support, it shows which source supports what, and it admits when the sources do not contain the answer." },
        { h: "A prompt that does this" },
        {
          ol: [
            "Put the documents first and the question last. With long inputs, this order tends to work better.",
            "Give each chunk an id, a title and a date, inside clear tags.",
            "Say that the answer must come from these documents only.",
            "Ask for the document id after each claim.",
            "Say what to do when the documents do not answer the question, and when they disagree.",
          ],
        },
        {
          code: String.raw`def build_prompt(question: str, chunks: list[dict]) -> str:
    docs = "\n".join(
        f"<doc id='{i}' title='{c['title']}' updated='{c['updated']}'>\n{c['text']}\n</doc>"
        for i, c in enumerate(chunks, start=1)
    )
    return (
        f"<documents>\n{docs}\n</documents>\n\n"
        "Answer using only the documents above. After each claim, cite its id, like [2].\n"
        "If two documents disagree, prefer the newer one and mention the conflict.\n"
        "If the documents do not contain the answer, say that you could not find it, "
        "and name what is missing. Do not fill gaps from general knowledge.\n\n"
        f"<question>{question}</question>"
    )`,
          lang: "python",
        },
        { h: "Citations from the API" },
        { p: "When a model types “[2]” itself, it can type the wrong number. Claude's citations feature avoids this. You send each chunk as a document with citations switched on. The answer comes back in pieces, and the cited pieces carry the exact source text and its position. The API extracts that text from your documents, so the pointer is always real." },
        {
          code: String.raw`import anthropic

client = anthropic.Anthropic()

def answer(question: str, chunks: list[dict]) -> None:
    docs = [
        {
            "type": "document",
            "title": c["title"],
            "source": {"type": "text", "media_type": "text/plain", "data": c["text"]},
            "citations": {"enabled": True},
        }
        for c in chunks
    ]
    response = client.messages.create(
        model="claude-sonnet-5-5",
        max_tokens=4096,
        messages=[{"role": "user", "content": [*docs, {"type": "text", "text": question}]}],
    )
    for block in response.content:
        if block.type == "text":
            print(block.text)
            for cite in block.citations or []:
                print("   from", cite.document_title, "->", cite.cited_text)`,
          lang: "python",
        },
        { p: "One limit to plan for: you cannot combine this feature with structured outputs in the same request." },
        { p: "A real pointer is still not proof. The answer says “refunds take 14 days for all customers”. The cited text says “refunds take 14 days for EU customers”. The citation exists, and the claim goes beyond it. Checking support is the job of the faithfulness eval, later in this chapter." },
        { h: "Teach it to stop" },
        { p: "When retrieval finds nothing useful, a model without instructions often answers anyway, from memory or by guessing. The user cannot see the difference. So give it a clear way out, and then test it. Add questions to your eval set that the corpus cannot answer, and count how often the system says so." },
        { p: "Also count the opposite error. A system that refuses when the answer is right there is safe and useless. The two rates pull against each other, so report both." },
        { tip: "When the system cannot answer, give people a next step: the closest pages it found, or a way to reach a person. And log these cases, because a pile of similar ones shows you a gap in your content." },
        { key: "Documents first, question last, a citation for every claim, and an “I don't know” that you prompt for and measure." },
      ],
    },
    {
      kind: "read",
      title: "Citations",
      url: "https://platform.claude.com/docs/en/build-with-claude/citations",
      source: "Claude docs",
      minutes: 30,
      why: "Read “How citations work” and the table of document types. Work out which type fits your chunks: plain text lets the model cite single sentences, and custom content keeps your own blocks. Skim the response format until you need it.",
      res: 19,
    },
    {
      kind: "lesson",
      title: "How much context? Lost in the middle, and RAG versus long context",
      minutes: 6,
      body: [
        { p: "Suppose the right chunk is in your top 5. You could also send the top 50, to be safe. More evidence cannot hurt, or can it?" },
        { h: "It can" },
        { p: "In 2023, Liu and colleagues hid one useful document among many others and changed only its position. The models they tested answered best when it came first or last, and worse when it was in the middle. The effect became known as **lost in the middle**." },
        { p: "Newer models handle position better, but length still has a cost. Researchers at Chroma tested 18 models in 2025 and found that results became less reliable as the input grew, even on simple tasks. They called it **context rot**. Text that looks relevant and is not does extra harm. RAG is very good at producing exactly that kind of text, because every retrieved chunk is at least about the right topic." },
        { h: "What to do about it" },
        {
          ul: [
            "Send fewer and better chunks. This is what your reranker is for.",
            "Remove near-duplicates, so that one fact does not fill five places.",
            "Join neighboring chunks from the same document, so that the model reads whole passages.",
            "Put the strongest evidence at an end of the list, not in the middle.",
            "Find the number by testing. Try 3, 5, 10 and 20 chunks, and plot answer quality against cost.",
          ],
        },
        { p: "Do not assume that the answer is always “very few”. Anthropic got its best results with 20 chunks in its contextual retrieval tests. The right number depends on your chunks, your questions and your model." },
        { h: "RAG or the whole corpus?" },
        { p: "Many current models accept a million tokens. A small corpus can simply go in the prompt. Compare the two approaches on five points." },
        {
          ul: [
            "**Misses.** Long context never fails to retrieve. RAG can.",
            "**Focus.** RAG sends a short prompt. Long context depends on the model finding the right line in a very long one.",
            "**Cost.** Long context pays for the whole corpus on every question. Prompt caching cuts this sharply, but only while the cache is warm.",
            "**Latency.** Reading a very long prompt takes time, though a cached one starts faster.",
            "**Permissions and size.** With long context you cannot give each user a different view without building a different prompt, and a large corpus does not fit.",
          ],
        },
        { p: "Two examples. A 60,000-token handbook with steady traffic all day: put it in a cached prompt. A wiki of 40,000 pages with per-team access: use RAG. There is also a middle way. Use search to find the right three documents, then send those documents whole." },
        { tip: "Context that works in a demo may fail with real data, because a demo has few distractors. Test with a corpus of realistic size, full of similar pages." },
        { key: "Send the smallest set of strong evidence that answers the question, and choose between RAG and long context by testing both on the same questions." },
      ],
    },
    {
      kind: "video",
      title: "Context Rot: When Long Context Fails",
      youtubeId: "3s_N60u0jEY",
      channel: "Hamel Husain",
      minutes: 31,
      why: "Kelly Hong presents the Chroma experiments. Watch for why the popular needle-in-a-haystack test is too easy, and how distractors change the results.",
    },
    {
      kind: "read",
      title: "Lost in the Middle",
      url: "https://arxiv.org/abs/2307.03172",
      source: "Liu et al., 2023",
      minutes: 45,
      why: "Optional, for depth. Read the introduction and the multi-document question answering results, and look at the U-shaped curves. The models are old, so take the test design with you and not the numbers.",
      res: 12,
    },
    {
      kind: "lesson",
      title: "Retrieval evals: recall@k, MRR and nDCG",
      minutes: 7,
      body: [
        { p: "Without numbers, improving RAG means changing things and hoping. Retrieval is the easy half to measure, because no model has to judge anything. You need a list of questions, each labeled with the chunks or passages that answer it." },
        { h: "The metrics" },
        {
          ul: [
            "**Recall@k** asks how many of the relevant chunks are in the top k. If each question has one relevant chunk, it is simply the share of questions where that chunk made it. Watch this one first, because a missing chunk cannot be used.",
            "**Precision@k** asks how much of the top k is relevant. It tells you how much noise you send.",
            "**MRR**, mean reciprocal rank, looks at the position of the first relevant chunk. First place scores 1, second scores one half, fourth scores one quarter, and a miss scores zero. Then you average.",
            "**nDCG** is for grades of relevance, such as perfect, partial and useless. Higher positions count more, and the total is divided by the best possible order, so a perfect ranking scores 1.",
          ],
        },
        { h: "By hand, once" },
        { p: "Take three questions and a top 5. The right chunk is first for question one, third for question two, and missing for question three. Recall@5 is two out of three, or 0.67. MRR is one plus a third plus zero, divided by three, or 0.44." },
        { p: "Now a reranker moves question two from third to first. Recall@5 stays at 0.67, and MRR rises to 0.67. So recall tells you whether the evidence is there, and MRR tells you how well it is sorted." },
        {
          code: String.raw`def recall_at_k(found: list[str], relevant: set[str], k: int) -> float:
    return len(set(found[:k]) & relevant) / len(relevant)

def reciprocal_rank(found: list[str], relevant: set[str]) -> float:
    for rank, chunk_id in enumerate(found, start=1):
        if chunk_id in relevant:
            return 1 / rank
    return 0.0

runs = [
    (["a", "x", "y"], {"a"}),
    (["x", "y", "b"], {"b"}),
    (["x", "y", "z"], {"c"}),
]
print(sum(recall_at_k(f, r, 5) for f, r in runs) / len(runs))   # 0.67
print(sum(reciprocal_rank(f, r) for f, r in runs) / len(runs))  # 0.44`,
          lang: "python",
        },
        { h: "Where the questions come from" },
        { p: "Real questions from your logs are best. Before launch you have none, so make synthetic ones. Give a model one chunk and ask for a question that a real user might ask and that this chunk answers. The chunk is then the label." },
        { p: "Filter these by hand, because raw ones flatter your system. A model likes to reuse the chunk's own words, which makes keyword search look brilliant. It also writes polite, complete sentences, and people do not. Ask for different styles: three keywords, a typo, a vague complaint. Throw away anything that no user would ask, or that several chunks could answer." },
        { p: "Once you have traffic, mix real questions in, and keep adding the ones that failed." },
        { tip: "With 50 questions, one question is two points. A jump from 0.80 to 0.82 is one lucky question, not progress. Look at which questions changed, and collect more before you decide on small differences." },
        { key: "Label questions with their evidence, watch recall@k first, use MRR or nDCG for the order, and filter synthetic questions by hand." },
      ],
    },
    {
      kind: "read",
      title: "Evaluation measures in information retrieval",
      url: "https://www.pinecone.io/learn/offline-evaluation/",
      source: "Pinecone",
      minutes: 30,
      why: "Work through the recall@k, MRR and nDCG examples by hand before you look at the code. MAP is worth one read, but you will use it less often.",
      res: 17,
    },
    {
      kind: "practice",
      ex: 4,
      title: "Generate 100 question-answer pairs and filter them",
      brief: "Build the eval set that every later decision will rest on.",
      steps: [
        "Sample about 130 chunks. Spread them over documents and topics, so that one long document does not dominate.",
        "For each chunk, ask a model for one question that this chunk answers, plus a short reference answer. Rotate the style: keywords only, full sentence, vague, with a typo.",
        "Save the question, answer, chunk id, source passage and style as one JSON line each.",
        "Read every pair. Reject those that copy the chunk's wording, that no user would ask, that several chunks answer, or that have a wrong answer. Write down the reason.",
        "Keep about 100. Add 10 questions by hand that your corpus cannot answer.",
        "Run your retrieval eval twice, on the raw set and on the filtered set, and compare BM25 recall@5.",
      ],
      check: [
        {
          q: "How did BM25's recall@5 on the raw set most likely compare with the filtered set, and why?",
          options: [
            "Higher on raw, since copied wording is easy to match",
            "Lower on raw, since typos were removed by your filtering",
            "The same on both, since BM25 ignores how questions are worded",
            "Lower on raw, since BM25 needs the reference answers to match",
          ],
          answer: 0,
          explain: "Questions that reuse the chunk's words hand BM25 the answer. Once you remove them, the score drops toward what real users would see. The reference answers play no part in retrieval.",
        },
        {
          q: "You found a question that three chunks answer equally well, but only one is labeled. What happens if you keep it as it is?",
          options: [
            "The reranker will learn to prefer the labeled chunk",
            "Recall@5 will be overstated by the two extra chunks",
            "Finding either of the other two counts as a miss",
            "MRR is not affected, since it uses the first hit only",
          ],
          answer: 2,
          explain: "Incomplete labels punish correct results. Add all three chunks to the label, or drop the question. MRR is affected too, because the first labeled hit may come later than the first good one.",
        },
      ],
    },
    {
      kind: "video",
      title: "Modern Information Retrieval Evaluation In The RAG Era",
      youtubeId: "Trps2swgeOg",
      channel: "Hamel Husain",
      minutes: 58,
      why: "Nandan Thakur, who worked on the BEIR benchmark, explains why metrics made for search engines only partly fit RAG. Concentrate on why covering all the needed facts matters more than one perfect first result.",
    },
    {
      kind: "lesson",
      title: "Judging answers, and debugging the wrong ones",
      minutes: 7,
      body: [
        { p: "Good retrieval does not guarantee a good answer. So the answer gets its own scores. Each one asks a different question." },
        {
          ul: [
            "**Faithfulness.** Is every claim supported by the retrieved text?",
            "**Relevance.** Does it answer the question that was asked?",
            "**Correctness.** Does it agree with a trusted reference answer?",
          ],
        },
        { p: "They can disagree, and that is useful. Your index still holds last year's policy. The model reports it exactly. The answer is faithful, relevant and wrong. High faithfulness with low correctness points at your data or your retrieval, not at the model's writing." },
        { h: "Model judges need checking" },
        { p: "Usually a second model does the scoring: it reads the question, the sources and the answer, then gives a verdict. Ragas and similar libraries package such judges. Before you trust one, label about 50 answers yourself and compare. If the judge passes answers that you would fail, change its instructions. Ask for pass or fail plus a reason. A 7 out of 10 tells nobody what to fix." },
        { h: "“The answer is wrong.” Now what?" },
        { p: "Walk through the pipeline in order, and stop at the first stage that failed." },
        {
          ol: [
            "**Is the answer in your sources at all?** If not, it is a content gap. The right reply was “I don't know”.",
            "**Is it intact in the parsed text?** If the table is scrambled, fix the parsing.",
            "**Is the chunk among the first 100 candidates?** If not, fix the first stage: chunking, keyword search, the query, a wrong filter.",
            "**Is it in the final few that were sent?** If it was found and then dropped, fix the ranking or the cut-off.",
            "**It was in the prompt?** Then, and only then, it is generation: instructions, too much noise, conflicting sources, or the model.",
          ],
        },
        { p: "Here is the walk in practice. A user asks about the notice period for contractors and gets the one for employees. The contractor policy exists, and it parsed well. It is candidate 34 of 100, and you send 5. So the search found it and the ranking lost it. Try a reranker. An hour spent on the prompt would have been wasted." },
        { p: "A quick test separates the two halves. Paste the correct passage into the prompt by hand. If the answer becomes right, retrieval was the problem. If it stays wrong, look at generation." },
        { h: "Prove each part" },
        { p: "When you add a component, run the evals with and without it, and keep a table: baseline, then plus keyword search, plus reranker, plus context notes. Give each row its recall@5, MRR, faithfulness, correctness, latency and cost. This is an **ablation table**. It shows what to remove as well as what to keep, and in an interview it turns “I used a reranker” into “the reranker earned its place, and here is the number”." },
        { tip: "Save the retrieved chunks with every answer that you log. Without them you cannot tell afterwards which stage failed, because the index may have changed since." },
        { key: "Score retrieval and answers separately, check your judge against your own labels, and debug by finding the first stage where the evidence got lost." },
      ],
    },
    {
      kind: "read",
      title: "RAG cookbook: basic RAG to reranking, with retrieval evals",
      url: "https://github.com/anthropics/claude-cookbooks/blob/main/capabilities/retrieval_augmented_generation/guide.ipynb",
      source: "Anthropic cookbook",
      minutes: 120,
      why: "Run it as a model for your own project. Notice that it scores retrieval and end-to-end accuracy separately, and that each change gets its own row. Copy that structure for your ablation table.",
      res: 13,
    },
    {
      kind: "read",
      title: "Ragas",
      url: "https://docs.ragas.io/",
      source: "Ragas",
      minutes: 60,
      why: "Read the definitions of faithfulness, context precision and context recall, and run one of them on ten of your answers. Compare its verdicts with your own before you use it any further. Skip the integrations.",
      res: 9,
    },
    {
      kind: "practice",
      ex: 5,
      title: "RAG versus long context on your own corpus",
      brief: "Settle the debate for your data: the same 20 questions, answered both ways.",
      steps: [
        "Pick 20 questions with reference answers. Include 4 that need facts from several places and 2 that the corpus cannot answer.",
        "Count your corpus in tokens. If it does not fit the model's window, use the largest part that fits and still holds the answers, and write down what you cut.",
        "Run A: your RAG pipeline. Run B: the whole corpus first, with a cache marker after it, and the question last. Use the same model for both.",
        "Grade the answers against the references without looking at which run they came from.",
        "Log the input, cache and output tokens, the cost, and the time to the first token and to the end, for every answer.",
        "Make a table with accuracy, average cost and typical latency. Then list every question where the two runs disagree, and say why.",
        "Write one paragraph: at what corpus size, traffic or permission need would you switch from one to the other?",
      ],
      check: [
        {
          q: "In run B, the first question cost far more than the ones right after it. Why?",
          options: [
            "The model learned the corpus after the first answer",
            "Later questions were shorter and needed fewer tokens",
            "The first request includes a one-time setup charge",
            "The first call wrote the cache and later calls read it",
          ],
          answer: 3,
          explain: "Writing the corpus to the cache costs more than normal input, and reading it back costs a small fraction. The model learns nothing between calls. If your questions arrive hours apart, the cache expires and each one pays the high price again.",
        },
        {
          q: "RAG failed a question that needed facts from three pages, and long context got it right. What do you look at first?",
          options: [
            "Whether your grading of that answer was too strict",
            "Whether all three pages were among the retrieved chunks",
            "Whether the model can handle questions with several parts",
            "Whether the corpus was cached at the time of the request",
          ],
          answer: 1,
          explain: "The same model succeeded when it had all the facts, so it can handle the question. Most likely one page was missing from the evidence. Decomposition or a larger k are the usual fixes.",
        },
        {
          q: "Long context won on accuracy for your small corpus. Which new requirement would still push you to RAG?",
          options: [
            "Each user may only see some of the documents",
            "Answers must be written in three languages",
            "Users want longer and more detailed answers",
            "The tone must match the company's style guide",
          ],
          answer: 0,
          explain: "One shared prompt shows everything to everyone. Permissions need a selection per user, which is what filtered retrieval does. Language, length and tone are generation settings, and they work with either approach.",
        },
      ],
    },
  ],
  quiz: [
    {
      q: "Recall@5 is 0.93, and answer correctness is 0.54. Where do you look first?",
      options: [
        "At the chunker, which may cut passages badly",
        "At the embedding model, which may be too weak",
        "At generation, since the evidence usually arrives",
        "At the index, since ef_search may be too low",
      ],
      answer: 2,
      explain: "The right chunk is in the prompt for 93% of the questions, yet almost half of the answers are wrong. The loss happens after retrieval: instructions, noise, conflicting chunks or the model. The other three would show up as low recall.",
    },
    {
      q: "For three questions, the first relevant chunk is at rank 2, at rank 1, and missing. What is the MRR?",
      options: ["0.33", "0.50", "0.67", "0.75"],
      answer: 1,
      explain: "The scores are 1/2, 1 and 0. Their sum is 1.5, and divided by three questions that is 0.50. The 0.67 would be recall, which only counts whether a relevant chunk was found. The 0.75 forgets to count the miss.",
    },
    {
      q: "An answer says refunds take 14 days for everyone. Its citation is a real passage that says 14 days for EU customers. Which check catches this?",
      options: [
        "A check that the cited text exists in the source",
        "A recall@k check on the retrieved chunks",
        "A relevance check against the user's question",
        "A faithfulness check of the claim and the passage",
      ],
      answer: 3,
      explain: "The passage exists, was retrieved and fits the question, so the first three checks pass. Only faithfulness asks whether the passage supports the claim as written, and here it does not.",
    },
    {
      q: "Answers are faithful in 96% of cases but correct in only 70%. What is the best explanation?",
      options: [
        "The evidence sent is often outdated or the wrong page",
        "The model ignores the sources and answers from memory",
        "The faithfulness judge and the model are the same size",
        "The prompt does not ask for a citation after each claim",
      ],
      answer: 0,
      explain: "The model repeats its sources accurately, and the sources are wrong for the question. Look at retrieval, versions and freshness. If it answered from memory, faithfulness would be low.",
    },
    {
      q: "To be safe, a teammate raises the number of chunks from 6 to 60. Recall goes up and correctness goes down. Why is that plausible?",
      options: [
        "Recall and correctness always move in opposite directions",
        "The citations feature stops working with so many documents",
        "Dozens of similar but unhelpful chunks distract the model",
        "Larger prompts make the model's temperature less stable",
      ],
      answer: 2,
      explain: "More chunks include the right one more often, but also many near misses, and models use evidence less reliably in long, noisy inputs. There is no law that the two metrics oppose each other: better ranking often raises both.",
    },
    {
      q: "Your RAG bot never says “I don't know”, and its eval scores are excellent. What is missing from the eval set?",
      options: [
        "Questions that the corpus cannot answer",
        "Questions written by a larger model",
        "Longer reference answers for each question",
        "Several relevant chunks for each question",
      ],
      answer: 0,
      explain: "If every question has an answer in the corpus, making things up is never tested. Add unanswerable questions and measure the share of correct refusals, along with wrong refusals on the answerable ones.",
    },
    {
      q: "Before you let a model judge decide whether releases pass, what is the most important step?",
      options: [
        "Use the same model for the judge as for the answers",
        "Run the judge ten times and average its scores",
        "Ask for a score from 1 to 100 for finer detail",
        "Compare its verdicts with labels you made yourself",
      ],
      answer: 3,
      explain: "A judge is only useful if it agrees with people who know the domain. Averaging makes a biased judge steadier, not right. Finer scales add noise, and pass or fail with a reason is easier to check.",
    },
  ],
};

const c6: LessonChapter = {
  id: "c6",
  title: "Advanced patterns and production",
  summary: "Know when plain RAG is not enough, and keep a real system fresh, safe and affordable.",
  topics: [11, 12],
  outcomes: [
    "Match agentic RAG, GraphRAG, text-to-SQL and page-image retrieval to the questions they suit",
    "Sync an index with its sources, including deletions",
    "Enforce permissions and tenant isolation inside the search",
  ],
  steps: [
    {
      kind: "lesson",
      title: "Agentic RAG, GraphRAG and text-to-SQL",
      minutes: 7,
      body: [
        { p: "The pipeline so far has a fixed shape: one question, one search, one answer. Some questions do not fit. Here are three patterns, each for a different kind of misfit." },
        { h: "Agentic RAG: search again" },
        { p: "“Which customers are affected by the bug that was fixed in the release after 4.2?” You first have to find the release, then the bug, then the customers. You cannot write the second search until you have read the first result." },
        { p: "In agentic RAG, search becomes a tool that the model calls in a loop. It searches, reads, and decides whether to search again, with other words or in another source. Coding agents work this way. They often use simple text search, and repeated tries make up for a weak single search." },
        {
          code: String.raw`search_tool = {
    "name": "search_docs",
    "description": (
        "Search the product docs by keyword and by meaning. Use exact error codes "
        "and names when you have them. If the results do not answer the question, "
        "search again with different words. Returns up to 8 passages with ids and dates."
    ),
    "input_schema": {
        "type": "object",
        "properties": {
            "query": {"type": "string"},
            "version": {"type": "string", "description": "Optional, such as 4.2"},
        },
        "required": ["query"],
    },
}`,
          lang: "python",
        },
        { p: "You pay with more model calls, longer and less predictable waits, and new ways to fail: searching in circles, or stopping too soon. Limit the number of searches, and review the steps as well as the final answer." },
        { h: "GraphRAG: see the whole corpus" },
        { p: "“What are the main complaints in these 3,000 interviews?” No chunk holds the answer, and the top ten show you ten interviews. Microsoft's GraphRAG prepares for such questions while indexing. A model extracts people, things and their relations from all the text. The resulting graph is divided into communities of related items, and a model writes a summary of each community. A question about the whole corpus is then answered from these summaries." },
        { p: "The preparation needs many model calls, and it has to be updated when the data changes. And note that the name is misleading: you do not need a graph database to work with linked data. If you only need to follow one or two links, an ordinary table or an agent with search will often do." },
        { h: "Text-to-SQL: calculate" },
        { p: "“How many enterprise customers left in the third quarter?” That is arithmetic over records. Give the model the table definitions, a description of the important columns, and a few example questions with their SQL. It writes a query, you run it, and the model explains the result." },
        { p: "Treat that query as untrusted input. Use a read-only database account that can see only the permitted tables, set a time limit, and cap the number of rows. The dangerous errors are the quiet ones: the query runs, and it counts the wrong thing. So test with questions whose answers you already know." },
        { h: "Choose by the question" },
        {
          ul: [
            "One fact in one place: plain hybrid RAG.",
            "Several steps that depend on each other: agentic RAG.",
            "A theme across everything: summaries made in advance, as in GraphRAG.",
            "Counts, sums and trends: text-to-SQL.",
          ],
        },
        { tip: "Build the plain version first and collect its failures. They tell you which of these patterns you need. Many teams find that they need none of them, or only one." },
        { key: "Each advanced pattern solves one kind of question that plain RAG cannot, and costs extra every day, so let real failed questions choose it." },
      ],
    },
    {
      kind: "read",
      title: "GraphRAG",
      url: "https://microsoft.github.io/graphrag/",
      source: "Microsoft",
      minutes: 60,
      why: "Optional, for depth. Read the overview and the difference between global and local search. If you run the example, use a very small text, because indexing makes many model calls.",
      res: 11,
    },
    {
      kind: "video",
      title: "Graph Databases: When to Use Them (And When to Run Away)",
      youtubeId: "7kXY-2fYdHI",
      channel: "Hamel Husain",
      minutes: 34,
      why: "Jo Kristian Bergum separates the GraphRAG technique from the purchase of a graph database. Note the simpler options he would try first. This is good material for a design interview.",
    },
    {
      kind: "lesson",
      title: "Late interaction and searching page images",
      minutes: 5,
      body: [
        { p: "A normal embedding squeezes a whole chunk into one vector. Details get lost. A cross-encoder keeps them, but it is too slow to run over everything. Late interaction sits between the two." },
        { h: "ColBERT: one vector per token" },
        { p: "ColBERT stores a small vector for every token of every chunk. At search time, the question also becomes one vector per token. Each question token looks for its best match in the chunk, and these best scores are added up. The document side is still computed in advance, so it stays fast. The comparison happens late, token by token, which gives the method its name." },
        { p: "Think of the question “refund period for contractors abroad”. With a single vector, “abroad” is one faint part of an average. With late interaction, the token “abroad” looks for its own match and adds its own points. That helps with specific questions, and with subjects the model has not seen in training." },
        { p: "The bill is storage. A chunk of 300 tokens has 300 vectors instead of one. They are small and can be compressed, but the index is still larger, and not every database supports several vectors per item. A cheaper way to use the same idea is to rerank: let normal search find 100 candidates, and score only those with ColBERT." },
        { h: "ColPali: search the picture of the page" },
        { p: "Some documents lose their meaning when you extract the text. Think of slides, charts, forms and scanned plans. ColPali skips the extraction. It takes an image of each page and gives it to a vision-language model, which creates one vector per small area of the image. A question is then matched against these areas, in the same way as in ColBERT." },
        { p: "Consider a folder with 5,000 slide decks. Text extraction gives you “Q3, 42%, see chart”. Page-image search can find the slide with the right chart for “customer growth by region”, and then a vision-capable model reads the slide to answer." },
        { p: "You avoid a fragile parsing step. In return you store many vectors per page, and you send images to the final model. Exact codes and long plain text are often served better by ordinary text search, so many systems keep both." },
        { h: "A middle way" },
        { p: "You can also let a vision model describe each figure in words, and index the description like any other chunk. It fits into your existing pipeline. But you can only find what the description mentions." },
        { tip: "Take 30 questions about your most visual documents, and compare text search with page-image search on those alone. An average over the whole corpus would hide the difference." },
        { key: "Late interaction keeps one vector per token for finer matching at a higher storage cost, and ColPali applies it to page images, so visual documents can be searched without parsing." },
      ],
    },
    {
      kind: "video",
      title: "Late Interaction Beats Single Vectors For RAG, introduction to PyLate",
      youtubeId: "1x3k0V2IITo",
      channel: "Hamel Husain",
      minutes: 36,
      why: "Watch for the limits of squeezing a text into one vector, and how token-level matching avoids them. The parts about the PyLate library are optional.",
    },
    {
      kind: "lesson",
      title: "Production: freshness, permissions and cost",
      minutes: 8,
      body: [
        { p: "A demo indexes its documents once. In production, documents change, people leave teams, and the same question arrives a thousand times a day. From here on, RAG is mostly a data pipeline." },
        { h: "Update only what changed" },
        { p: "Give every document a stable id, and store a hash of its content. At each sync, compare the hashes. New documents are added. Changed ones have their old chunks removed and new ones written. Documents that have disappeared from the source are deleted from the index. Deletion is the step that people forget, and then the assistant quotes a policy that was withdrawn in the spring." },
        {
          code: String.raw`import hashlib

def plan_sync(source: dict[str, str], indexed: dict[str, str]) -> dict[str, set[str]]:
    """source maps doc id to text, indexed maps doc id to the stored hash."""
    current = {d: hashlib.sha256(t.encode()).hexdigest() for d, t in source.items()}
    return {
        "add": current.keys() - indexed.keys(),
        "replace": {d for d in current.keys() & indexed.keys() if current[d] != indexed[d]},
        "delete": indexed.keys() - current.keys(),
    }`,
          lang: "python",
        },
        { p: "Protect the delete step. If the source is down and returns an empty list, this plan deletes everything. Stop and raise an alert when a sync wants to remove more than a few percent of the index." },
        { h: "Duplicates and old versions" },
        { p: "The same page may exist under two links, as a PDF, and in three versions. Together they can fill your top five with one fact. Remove exact copies by their hash. Find near copies with a similarity method such as MinHash. Keep a date and a version on each chunk, search the current version by default, and show the date in the answer." },
        { h: "Permissions belong in the search" },
        { p: "Here is the rule: text that a user may not read must never enter the prompt. You cannot repair it afterwards. If you remove the citation, the model has still read the secret and may repeat it." },
        { p: "So store on every chunk who may see it. Take the user's identity from the login session, never from the model's output, and filter inside the search. Then keep the rights up to date. When someone loses access to a folder, the index has to learn about it soon." },
        { p: "When you serve many customers, you have two choices. A **shared index** with a required tenant filter is cheap and easy to run, but a single forgotten filter leaks data. A **separate space per tenant**, such as a partition, a namespace or a collection, isolates better and is more work at large numbers. Customers with strict rules or a great deal of data often get their own." },
        { h: "Caching, with care" },
        {
          ul: [
            "Reuse embeddings for chunks with an unchanged hash. This is always safe, as long as the model is the same.",
            "Use prompt caching for long, fixed instructions.",
            "Be careful with caches that return an old answer to a similar question. “Refunds in the EU” and “refunds in the US” look almost alike and need different answers. Such a cache must also respect permissions.",
          ],
        },
        { h: "Watch it" },
        { p: "For each question, log the rewritten query, the filters, the chunk ids and scores, the answer, the time per stage, the cost and any feedback. Look through the failures every week, and add the instructive ones to your eval set. Logs contain personal data, so limit who can read them and how long you keep them." },
        { tip: "Write an automated test in which user A asks for a document that only user B may read, and expect no trace of it in the retrieved chunks. Run it on every change. This kind of leak raises no error, so nobody notices until it matters." },
        { key: "Sync additions, changes and deletions, apply permissions inside the search, cache only what is safe to reuse, and turn logged failures into new evals." },
      ],
    },
    {
      kind: "read",
      title: "Qdrant documentation",
      url: "https://qdrant.tech/documentation/",
      source: "Qdrant",
      minutes: 60,
      why: "Read the pages on filtering, hybrid queries and multitenancy. Pay attention to when they advise one shared collection with a tenant field, and when separate ones. Skip the deployment pages unless you choose Qdrant.",
      res: 8,
    },
    {
      kind: "read",
      title: "Systematically Improving Your RAG",
      url: "https://jxnl.co/writing/2024/05/22/systematically-improving-your-rag/",
      source: "Jason Liu",
      minutes: 60,
      why: "Read the whole post as a checklist for the months after launch: synthetic questions, query segments, feedback, monitoring. Write down the two steps that your project lacks. His other RAG posts are optional.",
      res: 3,
    },
  ],
  quiz: [
    {
      q: "“What are the recurring themes in our 3,000 exit interviews?” Your RAG system answers from ten interviews. What kind of change does this question need?",
      options: [
        "A stronger reranker over the same candidates",
        "Summaries of the whole corpus, built in advance",
        "Smaller chunks with their headings prepended",
        "A lower RRF constant to favor the top results",
      ],
      answer: 1,
      explain: "The answer is spread over everything, so no selection of ten chunks can hold it. GraphRAG-style summaries cover the full corpus. Ranking and chunking changes only alter which ten interviews you see.",
    },
    {
      q: "“Who approved the vendor that caused last month's outage?” needs the outage report first and the approval record second. Which pattern fits?",
      options: [
        "Text-to-SQL over the outage table",
        "A semantic cache of earlier answers",
        "One hybrid search with a much larger k",
        "An agent that searches, reads and searches again",
      ],
      answer: 3,
      explain: "The second search needs the vendor's name, which is only known after the first result is read. A single search cannot use that name, however large k is. The facts are in documents, so SQL does not fit.",
    },
    {
      q: "A policy was deleted from the wiki in March. In June, the assistant still cites it. What most likely went wrong?",
      options: [
        "The sync adds and updates documents but never deletes",
        "The reranker prefers older documents to newer ones",
        "The embedding model was trained before March",
        "The generation prompt does not ask for dates",
      ],
      answer: 0,
      explain: "The chunks are still in the index, so they can still be retrieved. Compare the ids in the index with the ids in the source, and remove what is gone. A prompt that asks for dates would make the error easier to see, but would not remove it.",
    },
    {
      q: "All customers share one index. The app searches everything, then removes citations to other customers' documents from the answer. What is the main problem?",
      options: [
        "Users see fewer citations than they expect",
        "The search is slower than it needs to be",
        "Other customers' text already reached the prompt",
        "The reranker's scores become less reliable",
      ],
      answer: 2,
      explain: "The model has read the confidential text and can repeat it without a citation. The tenant filter has to be part of the search. The missing citations and the speed are real side effects, but the leak is the serious one.",
    },
    {
      q: "Your corpus is 6,000 slide decks full of charts. Text extraction returns fragments, and search quality is poor. What is worth testing?",
      options: [
        "A larger overlap between the extracted chunks",
        "Page-image retrieval with a ColPali-style model",
        "Query decomposition before each search",
        "BM25 with a lower length normalization",
      ],
      answer: 1,
      explain: "The meaning is in the visuals, and the extraction loses it, so every method that works on the extracted text inherits the gap. Searching page images avoids it, at the cost of more storage and a vision-capable model.",
    },
    {
      q: "To save money, a team returns a stored answer whenever a new question is very similar to an old one. What should worry you most?",
      options: [
        "Computing the similarity costs more than generating",
        "Stored answers cannot contain any citations",
        "The provider's own prompt cache will stop working",
        "Near-identical questions can need different answers",
      ],
      answer: 3,
      explain: "“Refunds in the EU” and “refunds in the US” are very close as vectors, and their answers differ. The same question from two users with different permissions is a second trap. Similarity is cheap to compute, and citations can be stored.",
    },
  ],
};

const chapters: LessonChapter[] = [c1, c2, c3, c4, c5, c6];

const exam: QuizQuestion[] = [
  {
    q: "In a design interview you draw a reranker. The interviewer asks why it is there. Which answer is the strongest?",
    options: [
      "Most production RAG systems and vendor guides include one",
      "It lets us use a cheaper embedding model without any loss",
      "It raised recall@5 in our ablation, at a known latency",
      "Cross-encoders are known to be more accurate than embeddings",
    ],
    answer: 2,
    explain: "A measurement on your own questions, with its cost, justifies a component. The last answer is true in general, but it does not show that this system needs a reranker. The first only says that it is common.",
  },
  {
    q: "A user reports a wrong answer. You want to know quickly whether retrieval or generation failed. What do you do?",
    options: [
      "Put the correct passage in the prompt and ask again",
      "Ask the model to rate how confident it was in its answer",
      "Raise the number of retrieved chunks and ask again",
      "Switch to a larger model and compare the two answers",
    ],
    answer: 0,
    explain: "With perfect evidence, only generation is being tested. If the answer becomes right, retrieval was at fault. Changing k or the model may hide the symptom without telling you which half failed.",
  },
  {
    q: "The right chunk is candidate 41 of 100, and the model receives the top 8. Which stage needs work?",
    options: ["Parsing", "Generation", "First-stage recall", "Ranking"],
    answer: 3,
    explain: "The chunk exists and was found, so parsing and first-stage recall did their job. It was sorted too low to be sent. Generation never saw it. This is a typical case for a reranker.",
  },
  {
    q: "Your users ask two kinds of questions: exact error codes, and vague descriptions of symptoms. Which retrieval setup suits both?",
    options: [
      "Vector search with the largest model you can afford",
      "BM25 and vector search, merged by rank",
      "BM25 alone, with a long list of synonyms",
      "Vector search, with the codes stripped from the query",
    ],
    answer: 1,
    explain: "BM25 catches the codes, vectors catch the descriptions, and RRF merges the lists without comparing their scores. A larger embedding model still blurs codes, and a synonym list never covers how people describe symptoms.",
  },
  {
    q: "For which corpus should contextual retrieval bring the largest gain?",
    options: [
      "FAQ entries, each with its question and full answer",
      "Product reviews of two or three sentences each",
      "Filings that say “the company” and “this quarter”",
      "A glossary that has one term and definition per chunk",
    ],
    answer: 2,
    explain: "Those paragraphs depend on names and dates that are stated elsewhere, and a context note puts them back. The other chunks already explain themselves, so a note adds cost and little else.",
  },
  {
    q: "A chatbot for a 40-page employee guide gets steady traffic all day. The guide is the same for everyone. What is the simplest design that should work?",
    options: [
      "The full guide in a cached prompt, then the question",
      "A vector database with hybrid search and a reranker",
      "A model fine-tuned on the text of the employee guide",
      "An agent with search tools and a limit of five searches",
    ],
    answer: 0,
    explain: "The guide is small, shared and stable, and steady traffic keeps the cache warm. Retrieval adds parts that can fail without solving a problem you have. Fine-tuning is a poor store for facts that must be cited and updated.",
  },
  {
    q: "You tested a new chunk size and a new embedding model in one run. Recall@5 rose from 0.74 to 0.83. What can you conclude?",
    options: [
      "Both changes helped by a similar amount",
      "The new model helped, and the chunk size did not",
      "Nothing, because recall@5 cannot compare two indexes",
      "The pair helped, but not which of the two changes did",
    ],
    answer: 3,
    explain: "One change might have helped a lot while the other did harm. Test each one alone, then both together, on the same questions. Recall@5 does compare indexes fairly, if the labels do not depend on the chunking.",
  },
  {
    q: "An internal assistant must never reveal HR files to other teams. Where do you enforce this?",
    options: [
      "In the system prompt, as a strict rule with examples",
      "In the search, with a filter on the user's login",
      "In the output, with a check for names and salaries",
      "In the reranker, by scoring HR chunks near zero",
    ],
    answer: 1,
    explain: "Text that is never retrieved cannot leak. A prompt rule can be talked around, an output check misses paraphrases, and a low score is not a guarantee. An output check can still be a useful second layer.",
  },
  {
    q: "Faithfulness is 0.97, correctness is 0.66, and many of the wrong answers cite pages from 2023. What do you fix?",
    options: [
      "The prompt, so that the model follows its sources more closely",
      "The judge, since the two scores should be about equal",
      "The index, so that current versions are used by default",
      "The chunk size, so that more text fits into each chunk",
    ],
    answer: 2,
    explain: "The model already follows its sources, and the sources are old. Remove or filter outdated versions, and check that the sync handles updates and deletions. Faithfulness and correctness measure different things, so a gap between them is information.",
  },
  {
    q: "On raw synthetic questions, BM25 alone reaches recall@5 of 0.96. On the first real user questions it reaches 0.61. What is the most likely cause?",
    options: [
      "The synthetic questions reuse the wording of the chunks",
      "BM25 gets less accurate as the query traffic increases",
      "Real users ask for things that the corpus does not cover",
      "The synthetic set had too many unanswerable questions",
    ],
    answer: 0,
    explain: "A model that writes a question from a chunk tends to borrow its words, which gives keyword search an easy match. Filter such questions by hand and mix in real ones. Missing content may add to the gap, but the near-perfect synthetic score points at copied wording.",
  },
  {
    q: "In a chat, the user asks about the Basic plan, then writes “and can I add seats later?” Retrieval returns pages about stadium seating rules. What is the first fix?",
    options: [
      "Remove the stadium documents from the corpus",
      "Lower the length normalization in the BM25 index",
      "Add a reranker that reads the last message only",
      "Rewrite it as a standalone question first",
    ],
    answer: 3,
    explain: "The message leaves out the plan, so the search is guessing. A rewrite such as “Can I add seats to the Basic plan later?” restores the topic. A reranker that sees only the last message has the same gap.",
  },
  {
    q: "“What was our average deal size per region last quarter?” The deals are in a CRM database, and their notes are in your index. How should the assistant answer?",
    options: [
      "Retrieve the 50 nearest deal notes and average their values",
      "Write a read-only SQL query over the deals table",
      "Use GraphRAG summaries of the deal notes by region",
      "Let an agent search the notes until it has enough deals",
    ],
    answer: 1,
    explain: "An average needs every deal, and the database has them all in a form that can be calculated. Any kind of note retrieval works from a sample of text. Run the query with a restricted account, and check the approach on questions with known results.",
  },
];

export const lessons: LessonCourse = { courseId: "p5", chapters, exam };
