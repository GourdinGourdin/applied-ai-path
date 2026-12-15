import type { LessonCourse } from "./types";

export const lessons: LessonCourse = {
  "courseId": "p2",
  "chapters": [
    {
      "id": "c1",
      "title": "Just enough math and machine learning",
      "summary": "The vectors, probabilities and training loop that every later chapter builds on, without heavy math.",
      "topics": [
        0,
        1,
        2
      ],
      "outcomes": [
        "Compute a dot product, cosine similarity and softmax, and say what each one is for",
        "Explain loss, gradient descent and backpropagation in plain words",
        "Pick precision, recall or F1 for a task and keep train, validation and test data honest"
      ],
      "steps": [
        {
          "kind": "lesson",
          "title": "Vectors, dot products and softmax",
          "minutes": 7,
          "body": [
            {
              "p": "Everything inside a language model is a list of numbers. A piece of a word becomes a list of a few thousand numbers. A whole sentence can become another list. To follow the rest of this course you need four tools: vectors, the dot product, matrix multiplication and softmax. You do not need to do calculus by hand."
            },
            {
              "h": "Vectors"
            },
            {
              "p": "A vector is an ordered list of numbers, such as [0.2, -1.3, 0.7]. You can picture it as an arrow from the origin to a point in space. In a model, a vector stands for something: a token, a sentence, or the model's working state at one position in the text. Training arranges these vectors so that similar things point in similar directions."
            },
            {
              "h": "Dot product and cosine similarity"
            },
            {
              "p": "The dot product multiplies two vectors element by element and adds up the results. For a = [1, 2, 0] and b = [2, 1, 1], the dot product is 1×2 + 2×1 + 0×1 = 4. A large positive number means the arrows point roughly the same way. Zero means they are unrelated, at a right angle. A negative number means they point in opposite directions."
            },
            {
              "p": "The dot product also grows with the length of the vectors. A very long arrow gets a big score even if its direction is only roughly right. Cosine similarity removes length: divide the dot product by the two lengths. The length of a is the square root of 5, about 2.24. The length of b is the square root of 6, about 2.45. So the cosine similarity is 4 divided by 5.48, about 0.73. The result is always between -1 and 1 and measures direction only."
            },
            {
              "p": "If you scale every vector to length 1 first, the dot product and the cosine similarity are the same number. That is why many embedding APIs return unit-length vectors and why vector databases often use a plain dot product."
            },
            {
              "code": "import numpy as np\n\na = np.array([1.0, 2.0, 0.0])\nb = np.array([2.0, 1.0, 1.0])\ndot = a @ b                                            # 4.0\ncos = dot / (np.linalg.norm(a) * np.linalg.norm(b))    # about 0.73\n\ndef softmax(z):\n    z = np.asarray(z, dtype=float)\n    e = np.exp(z - z.max())     # subtract the max so exp never overflows\n    return e / e.sum()\n\nprint(softmax([2.0, 1.0, 0.1]))  # about [0.66 0.24 0.10]",
              "lang": "python"
            },
            {
              "h": "Matrix multiplication"
            },
            {
              "p": "A matrix is a grid of numbers. Multiplying a vector by a matrix is many dot products at once: each row of the matrix is dotted with the vector, and you get one output number per row. A 768 by 768 matrix turns one 768-number vector into another 768-number vector. Read it as “move this vector into a new space”, for example from “what this token is” to “what this token is looking for”. Almost all the computation in a language model is matrix multiplication. That is why models run on GPUs, which do enormous numbers of multiply-and-add operations in parallel."
            },
            {
              "h": "Softmax"
            },
            {
              "p": "A model's last layer gives one raw score, called a logit, for every token in its vocabulary. Softmax turns those scores into probabilities. Raise e to the power of each score, then divide each result by the total. Every output is positive and they add up to 1. Bigger scores get a more than proportional share. For logits 2.0, 1.0 and 0.1, softmax gives about 0.66, 0.24 and 0.10. You will meet softmax twice more: inside attention, and when you set the temperature of a model."
            },
            {
              "h": "Gradients, as intuition"
            },
            {
              "p": "A gradient answers one question for every number in a model: if I nudge this number up a little, does the error go up or down, and how fast? Training uses the gradient to nudge every number in the direction that lowers the error. Libraries compute gradients for you. You only need the picture."
            },
            {
              "tip": "A common bug in hand-written softmax is to skip subtracting the largest logit. With large scores, the exponential overflows to infinity and you get NaN. The subtraction does not change the result, so always do it."
            },
            {
              "key": "Models represent things as vectors, compare them with dot products, transform them with matrix multiplication, and turn scores into probabilities with softmax."
            }
          ]
        },
        {
          "kind": "lesson",
          "title": "How models learn: loss, gradient descent and honest evaluation",
          "minutes": 8,
          "body": [
            {
              "p": "Supervised learning starts with examples that have an input and a correct output, called a label. An email and “spam or not”. An image and the digit it shows. A piece of text and the token that comes next. The model has adjustable numbers, called parameters or weights. It makes a prediction, and a loss function measures how wrong the prediction is. Training means finding weights that make the loss small across the training examples."
            },
            {
              "h": "Loss"
            },
            {
              "p": "For classification, and for language models, the usual loss is cross-entropy. It is the negative logarithm of the probability the model gave to the correct answer. If the model gave the correct next token a probability of 0.9, the loss is about 0.1. If it gave 0.01, the loss is about 4.6. Confident wrong answers are punished hardest. A language model's whole pretraining is this one loss, averaged over trillions of next-token predictions."
            },
            {
              "h": "Gradient descent"
            },
            {
              "p": "Picture the loss as a landscape with one dimension per weight. The gradient points uphill. Gradient descent takes a small step downhill, recomputes the gradient, and repeats. The step size is the learning rate. If it is too large, the loss jumps around or explodes. If it is too small, training crawls. In practice you compute the gradient on a small random batch of examples, not the whole dataset, and use an optimizer such as AdamW that adapts the step size for each weight."
            },
            {
              "code": "import numpy as np\n\n# Data from y = 3x plus noise. We want the model y = w * x to learn w.\nrng = np.random.default_rng(0)\nx = rng.uniform(-1, 1, 100)\ny = 3 * x + rng.normal(0, 0.1, 100)\n\nw, lr = 0.0, 0.1\nfor step in range(50):\n    pred = w * x\n    loss = np.mean((pred - y) ** 2)       # mean squared error\n    grad = np.mean(2 * (pred - y) * x)    # how the loss changes with w\n    w -= lr * grad                         # one step downhill\nprint(round(w, 2))                         # close to 3.0",
              "lang": "python"
            },
            {
              "h": "Overfitting and data splits"
            },
            {
              "p": "A model with enough capacity can memorize its training examples instead of learning the pattern. Training loss keeps falling while performance on new data gets worse. That is overfitting. To see it, split your data three ways. The training set is what the model learns from. The validation set is what you use to make choices: settings, when to stop, which prompt to keep. The test set is touched once, at the end, to report how well the final system works. If you make choices while looking at the test set, your reported score is too optimistic."
            },
            {
              "p": "This applies directly to applied AI work. When you tune a prompt on 40 examples, those 40 are your validation set. You need a separate held-out set to know whether the prompt really generalizes."
            },
            {
              "h": "Precision, recall and F1"
            },
            {
              "p": "Here is a worked example. A spam filter flags 50 emails. 40 of them really are spam, so 40 are true positives and 10 are false positives. There were 80 spam emails in total, so the filter missed 40. Precision is the share of flagged emails that were spam: 40 out of 50, or 0.8. Recall is the share of all spam that got flagged: 40 out of 80, or 0.5. F1 combines them as 2 × P × R divided by P + R, which here is about 0.62."
            },
            {
              "p": "Which metric matters depends on the cost of each mistake. For a fraud alert that a human reviews, you want high recall: missing fraud is expensive. For a filter that deletes email automatically, you want high precision: deleting a real email is expensive. Accuracy alone misleads on imbalanced data. If 1% of transactions are fraud, a model that always says “not fraud” is 99% accurate and completely useless."
            },
            {
              "tip": "Two mistakes to avoid: reporting accuracy on a heavily imbalanced problem, and reporting results on the same examples you used to tune your prompt or model."
            },
            {
              "key": "Training is gradient descent on a loss; evaluation is only honest on data you never tuned on, measured with a metric that matches the cost of each kind of error."
            }
          ]
        },
        {
          "kind": "lesson",
          "title": "Neural networks and backpropagation",
          "minutes": 7,
          "body": [
            {
              "p": "A neural network is a stack of simple layers. Each layer multiplies its input vector by a weight matrix, adds a bias vector, and applies a nonlinear function. A common nonlinearity is ReLU, which sets negative numbers to zero. GPT-style models use a smooth cousin called GELU. The nonlinearity is essential. Without it, any stack of matrix multiplications collapses into one single matrix multiplication, and depth would add nothing."
            },
            {
              "p": "A classic example classifies handwritten digits. The input is 784 pixel brightness values from a 28 by 28 image. Two hidden layers of 16 numbers each follow, then an output layer of 10 numbers, one per digit, passed through softmax. Counting every weight and bias gives 13,002 parameters. A modern language model has the same ingredients, with billions of parameters instead of thousands."
            },
            {
              "h": "Backpropagation"
            },
            {
              "p": "Training needs the gradient of the loss with respect to every weight. Backpropagation computes all of them in one backward pass using the chain rule from calculus. It starts at the loss and asks how the loss changes with each output. It then passes that sensitivity backward, layer by layer. For each weight, the gradient is roughly: how much the loss cares about this layer's output, times how much this weight moved that output."
            },
            {
              "p": "The clever part is the cost. The backward pass costs about the same order as the forward pass, a small multiple of it, no matter how many weights there are. That is what makes training networks with billions of weights possible at all."
            },
            {
              "p": "The full training loop has four steps. Run a forward pass on a batch to get predictions. Compute the loss. Run backpropagation to get gradients. Let the optimizer update the weights. Then repeat on the next batch. Language models train with exactly this loop."
            },
            {
              "code": "import torch\nfrom torch import nn\n\nmodel = nn.Sequential(\n    nn.Linear(784, 16), nn.ReLU(),\n    nn.Linear(16, 16), nn.ReLU(),\n    nn.Linear(16, 10),\n)\nopt = torch.optim.AdamW(model.parameters(), lr=1e-3)\nloss_fn = nn.CrossEntropyLoss()\n\nfor images, labels in train_loader:   # batches of shape (B, 784) and (B,)\n    logits = model(images)            # forward pass\n    loss = loss_fn(logits, labels)    # how wrong?\n    opt.zero_grad()\n    loss.backward()                   # backpropagation: a gradient for every weight\n    opt.step()                        # one gradient descent step",
              "lang": "python"
            },
            {
              "h": "Why this matters for applied work"
            },
            {
              "ul": [
                "After training, the model is a fixed function. Its weights do not change while you chat with it.",
                "Any “memory” in an AI app comes from text the app puts back into the prompt, not from learning.",
                "A model optimizes what its loss rewarded during training, not what you meant. Many odd behaviors trace back to that.",
                "Fine-tuning is this same loop, run on your own examples, starting from trained weights."
              ]
            },
            {
              "tip": "A frequent misconception: “the chatbot learned my name yesterday.” It did not. The app stored your name and inserted it into today's prompt. Keep the frozen weights and the changing context separate in your head."
            },
            {
              "key": "A neural network is layers of matrix multiplication and nonlinearity; backpropagation finds the gradient for every weight, and gradient descent follows it."
            }
          ]
        },
        {
          "kind": "video",
          "title": "Gradient descent, how neural networks learn",
          "youtubeId": "IHZwWFHWa-w",
          "channel": "3Blue1Brown",
          "minutes": 21,
          "why": "The clearest visual of a loss landscape and of what “learning” means for a network. Watch for the idea that the gradient tells each weight how much it matters."
        },
        {
          "kind": "video",
          "title": "Backpropagation, intuitively",
          "youtubeId": "Ilg3gGewQ5U",
          "channel": "3Blue1Brown",
          "minutes": 13,
          "why": "Backprop without equations: how the error flows backward and why each weight's nudge depends on the layer after it. The calculus follow-up is optional."
        },
        {
          "kind": "read",
          "title": "Neural networks series",
          "url": "https://www.3blue1brown.com/?topic=neural-networks",
          "source": "3Blue1Brown",
          "minutes": 60,
          "res": 0,
          "why": "The home of the series. Watch chapter 1, “But what is a neural network?”, if you have not seen it; chapters 2 and 3 are the two videos above. Chapter 4, the backpropagation calculus, is optional. Chapters 5 to 7 on transformers come back in chapter 3 of this course."
        },
        {
          "kind": "read",
          "title": "Essence of linear algebra",
          "url": "https://www.3blue1brown.com/?topic=linear-algebra",
          "source": "3Blue1Brown",
          "minutes": 70,
          "res": 1,
          "why": "Watch chapters 1 to 4 (vectors, linear combinations, linear transformations, matrix multiplication) and the chapter on dot products and duality. That is all the linear algebra this course uses. Skip determinants, cross products and eigenvectors for now."
        },
        {
          "kind": "read",
          "title": "Machine Learning Crash Course",
          "url": "https://developers.google.com/machine-learning/crash-course",
          "source": "Google",
          "minutes": 300,
          "res": 2,
          "why": "Do the modules on linear regression, logistic regression, classification (where precision, recall and thresholds live), datasets and overfitting, neural networks and embeddings, with their interactive exercises. Skip AutoML and the production systems modules for now."
        },
        {
          "kind": "read",
          "title": "StatQuest",
          "url": "https://www.youtube.com/@statquest",
          "source": "Josh Starmer",
          "minutes": 60,
          "res": 11,
          "why": "Optional, for any concept that will not stick. Search the channel for the topic you are stuck on: gradient descent, cross-entropy, backpropagation, or the confusion matrix and precision versus recall. Each video is short and builds intuition step by step."
        },
        {
          "kind": "read",
          "title": "Neural Networks: Zero to Hero",
          "url": "https://karpathy.ai/zero-to-hero.html",
          "source": "Andrej Karpathy",
          "minutes": 150,
          "res": 9,
          "why": "Optional, for depth. The first lecture builds a tiny autograd engine (micrograd) and makes backpropagation completely concrete. The full series runs to building GPT; come back to it after this course if you want to go deep."
        },
        {
          "kind": "practice",
          "ex": 0,
          "title": "Cosine similarity and softmax in NumPy",
          "brief": "Implement cosine similarity and softmax yourself, check them against library versions, and see why the numerical trick matters.",
          "steps": [
            "Create a virtual environment and run: pip install numpy scipy scikit-learn.",
            "Write cosine_similarity(a, b) using np.dot and np.linalg.norm.",
            "Generate 5 pairs of random 384-dimensional vectors and compare your result with sklearn.metrics.pairwise.cosine_similarity using np.allclose.",
            "Multiply one vector by 10 and recompute both the dot product and the cosine similarity. Note what changes.",
            "Write softmax(z, temperature=1.0) that divides by the temperature and subtracts the max before exponentiating. Compare with scipy.special.softmax.",
            "Write a naive softmax without the max subtraction and run both versions on the logits [1000, 999, 998].",
            "Print your softmax of [2.0, 1.0, 0.1] at temperatures 0.5, 1 and 2, and compare the top probability each time."
          ],
          "check": [
            {
              "q": "What happened when you ran the naive softmax (no max subtraction) on [1000, 999, 998]?",
              "options": [
                "It returned three nearly equal probabilities, since the logits are close",
                "It returned NaN values, because exp(1000) overflows to infinity",
                "It raised a ZeroDivisionError, because the exponentials summed to zero",
                "It returned the correct probabilities, but ran more slowly"
              ],
              "answer": 1,
              "explain": "exp(1000) is far beyond the largest 64-bit float, so it becomes inf and inf/inf is NaN. Subtracting the max turns the logits into [0, -1, -2], which gives the correct answer of about [0.67, 0.24, 0.09]."
            },
            {
              "q": "After multiplying vector a by 10, what did you observe?",
              "options": [
                "The dot product and the cosine similarity both grew by a factor of 10",
                "Neither value changed, because both of them measure direction only",
                "The dot product grew by a factor of 10; the cosine similarity did not change",
                "The cosine similarity grew by a factor of 10; the dot product did not change"
              ],
              "answer": 2,
              "explain": "The dot product grows with vector length; cosine similarity divides the length out, so scaling a vector leaves it unchanged. This is why cosine is the safer choice when vector lengths vary."
            },
            {
              "q": "For logits [2.0, 1.0, 0.1], how did the top probability change from temperature 1 to temperature 0.5?",
              "options": [
                "It rose from about 0.66 to about 0.86",
                "It fell from about 0.66 to about 0.50",
                "It stayed at about 0.66 in both cases",
                "It rose from about 0.66 to exactly 1.0"
              ],
              "answer": 0,
              "explain": "Dividing by 0.5 doubles the gaps between logits, so softmax gives the top token a bigger share (about 0.86). Temperature 2 flattens it to about 0.50. Only temperature approaching 0 pushes it toward 1. Temperature is applied inside the softmax, so the probabilities do change."
            }
          ]
        }
      ],
      "quiz": [
        {
          "q": "You rank documents by the raw dot product between a query vector and document vectors. Long documents with large-magnitude vectors keep winning even when they are off-topic. What is the simplest fix?",
          "options": [
            "Switch to an embedding model with more dimensions",
            "Rank by cosine similarity instead of dot product",
            "Apply softmax to the scores before ranking them",
            "Subtract the mean vector from every document vector"
          ],
          "answer": 1,
          "explain": "The raw dot product rewards vector length as well as direction. Cosine similarity, which equals the dot product of unit-length vectors, compares direction only. Softmax keeps the ranking order unchanged, and more dimensions do not remove the length effect."
        },
        {
          "q": "A fraud classifier reports 99.2% accuracy. About 1% of transactions are fraud. What should you look at before celebrating?",
          "options": [
            "The training loss curve, to check it is still falling",
            "The training accuracy, to compare with the test accuracy",
            "The parameter count, to check the model is big enough",
            "Precision and recall, measured on the fraud class"
          ],
          "answer": 3,
          "explain": "With 1% positives, “always say not fraud” is 99% accurate. Precision and recall on the rare class show whether the model catches fraud at all. The other checks say nothing about the rare class."
        },
        {
          "q": "During training, training loss keeps falling but validation loss has been rising for several epochs. What is happening and what do you do?",
          "options": [
            "The model is overfitting; go back to the checkpoint with the lowest validation loss",
            "The learning rate is too small; increase it until the validation loss catches up",
            "The validation set is unrepresentative; merge it into the training set and retrain",
            "The model is underfitting; keep training for more epochs until both losses fall"
          ],
          "answer": 0,
          "explain": "Diverging training and validation loss is the classic sign of memorizing the training data. Early stopping at the best validation loss is the direct fix; more data or regularization also helps. Underfitting would show high loss on both. Merging validation into training removes your only honest signal."
        },
        {
          "q": "You improve a prompt by testing it on the same 50 examples until it scores 96%, then report 96% to your team. What is wrong?",
          "options": [
            "Nothing: 50 examples is a large enough sample for a prompt",
            "You should have reported the F1 score instead of accuracy",
            "You tuned on those examples, so the score is too optimistic",
            "Nothing: prompts can't overfit, because no weights are trained"
          ],
          "answer": 2,
          "explain": "Every choice you make while looking at results fits those examples, so they acted as a validation set. Prompts overfit just like weights do. Only a separate held-out set that you did not tune on gives an honest estimate to report."
        },
        {
          "q": "Someone proposes removing the ReLU activations from a deep network “to make it faster”. What is the main problem?",
          "options": [
            "Backpropagation stops working, because the gradients become zero",
            "The whole stack collapses into a single linear transformation",
            "The softmax at the output no longer produces valid probabilities",
            "The network needs far more training data to reach the same accuracy"
          ],
          "answer": 1,
          "explain": "A product of matrices is just another matrix, so a deep linear network can only represent linear functions and depth adds no expressive power. Backprop would still run and softmax would still normalize, but the model could not learn curved decision boundaries, however much data it sees."
        },
        {
          "q": "Your training loss jumps around wildly and sometimes becomes NaN after a few hundred steps. What is the first thing to try?",
          "options": [
            "Add more layers to the network",
            "Use accuracy as the training loss",
            "Lower the learning rate",
            "Train on the validation set too"
          ],
          "answer": 2,
          "explain": "Steps that are too large overshoot the valley in the loss landscape and can blow up. A smaller learning rate is the standard first fix. Accuracy is not differentiable, so it cannot be a training loss."
        },
        {
          "q": "A user says: “Your assistant learned my preferences from last week's chat.” What is the accurate explanation?",
          "options": [
            "The app saved facts from earlier chats and adds them to the prompt",
            "The model ran a few steps of gradient descent on that conversation",
            "The model's attention layers keep each user's history between sessions",
            "The provider retrains the model each week on its users' conversations"
          ],
          "answer": 0,
          "explain": "At inference time weights are frozen. Apparent memory is the application storing facts and re-inserting them as context. Providers may train future models on data where terms allow, but that is not what the user saw."
        }
      ]
    },
    {
      "id": "c2",
      "title": "Tokens and embeddings",
      "summary": "How text becomes token IDs and vectors, and why that explains odd failures, uneven costs and how semantic search works.",
      "topics": [
        3,
        4
      ],
      "outcomes": [
        "Explain how byte-pair encoding builds a vocabulary and splits new text",
        "Predict tokenization-driven failures in spelling, arithmetic and non-English cost",
        "Use embeddings and cosine similarity for semantic search and clustering, and know their blind spots"
      ],
      "steps": [
        {
          "kind": "lesson",
          "title": "From text to tokens: byte-pair encoding",
          "minutes": 7,
          "body": [
            {
              "p": "A language model never sees letters or words. It sees a sequence of integers, each one an ID from a fixed vocabulary of tokens. A separate program, the tokenizer, converts text to IDs on the way in and IDs back to text on the way out. The tokenizer is built before the model is trained and stays fixed for the model's life."
            },
            {
              "p": "Why not use single characters? Sequences would be several times longer, and the cost of attention grows quickly with length. Each position would also carry very little meaning. Why not whole words? The vocabulary would be enormous and could never cover new words, typos, code, names or other languages. Subword tokens are the compromise: common words get one token, and rare words are split into pieces."
            },
            {
              "h": "How BPE builds a vocabulary"
            },
            {
              "ol": [
                "Start from a base vocabulary. Modern byte-level BPE starts with all 256 possible byte values, so any text in any language can be represented.",
                "Count every pair of adjacent symbols in a large training corpus.",
                "Merge the most frequent pair into a new symbol and add it to the vocabulary.",
                "Repeat until the vocabulary reaches the target size."
              ]
            },
            {
              "p": "A worked example. The corpus is “low low low lower lowest”. The pairs l+o and o+w each appear five times, more than any other pair. Merge l+o into “lo”. Now lo+w appears five times, so merge it into “low”. Next, low+e appears twice, so “lowe” becomes a token. After three merges, “low” is a single token, “lower” is “lowe” plus “r”, and “lowest” is “lowe” plus “s” plus “t”. On real data, with billions of words and tens of thousands of merges, common words like “the” and “ information” end up as single tokens."
            },
            {
              "p": "To encode new text, the tokenizer applies the learned merges in the same order. Vocabulary sizes vary: GPT-2 used about 50,000 tokens, and OpenAI's later encodings cl100k_base and o200k_base use about 100,000 and 200,000. A larger vocabulary means fewer tokens per text, but a larger embedding table in the model."
            },
            {
              "p": "Before merging, most tokenizers first split text into chunks with a pattern: words, numbers, punctuation and whitespace. Merges never cross those chunk boundaries. A leading space usually belongs to the following word, so “ hello” with a space and “hello” without one are different tokens with different IDs."
            },
            {
              "code": "import tiktoken\n\nenc = tiktoken.get_encoding(\"o200k_base\")\nids = enc.encode(\"Tokenization is surprisingly tricky.\")\nprint(len(ids), ids)\nprint([enc.decode([i]) for i in ids])   # see each piece, including leading spaces",
              "lang": "python"
            },
            {
              "h": "A rough rule of thumb"
            },
            {
              "p": "For English prose with OpenAI-style tokenizers, one token is about four characters, or roughly three quarters of a word. Treat that as a rough guide only. Code, numbers, unusual names and most other languages use more tokens per word. Different providers use different tokenizers, so the same text has a different token count on each model."
            },
            {
              "tip": "Never estimate cost or context use from word counts in production. Count with the exact tokenizer of your model, or use the provider's token-counting feature."
            },
            {
              "key": "A tokenizer turns text into integer IDs from a learned subword vocabulary; the model only ever sees those IDs, never letters."
            }
          ]
        },
        {
          "kind": "lesson",
          "title": "The odd failures tokenization causes",
          "minutes": 6,
          "body": [
            {
              "p": "Many strange model failures are tokenization failures. Once you know what the model actually sees, they become predictable, and you can design around them."
            },
            {
              "h": "Spelling, counting letters and reversing words"
            },
            {
              "p": "Ask a model how many times the letter r appears in “strawberry”. The model does not see ten letters. It sees a few tokens, perhaps something like “str”, “aw” and “berry”, each just an ID. To count letters, it must have learned which letters are inside each token, which it only partly has. Reversing a string, finding rhymes and solving anagrams fail for the same reason. Modern models do much better than early ones, often by spelling the word out letter by letter first, but the weakness is structural."
            },
            {
              "h": "Arithmetic"
            },
            {
              "p": "Numbers are split into chunks that do not line up with place value. Some tokenizers split every digit separately. Others group up to three digits, so “1234567” might become “123”, “456”, “7”. To add two long numbers, the model must line up digits that are hidden inside different chunks. This is one reason models make arithmetic slips that no calculator would make. The practical fix is to let the model call a tool, such as a code interpreter, for exact math."
            },
            {
              "h": "Cost and quality in other languages"
            },
            {
              "p": "Tokenizers are trained mostly on English and code. Common English words become single tokens. Text in many other languages, especially those with non-Latin scripts, breaks into many more tokens for the same meaning. That has three consequences. The same request costs more. It uses more of the context window. And it can be slightly weaker, because each token carries less meaning. If your product serves several languages, measure token counts per language and budget for them separately."
            },
            {
              "h": "Whitespace, formatting and code"
            },
            {
              "p": "Because a leading space is part of a token, a prompt that ends with a trailing space can push the model toward odd continuations: the next word would normally carry its own space. Indentation in code, long runs of spaces, and unusual Unicode characters can also inflate token counts. Early tokenizers even contained a few “glitch tokens”, strings that appeared in the tokenizer's training data but almost never in the model's, which produced bizarre outputs."
            },
            {
              "h": "Designing around it"
            },
            {
              "ul": [
                "For exact counting, math or string manipulation, give the model a code tool instead of trusting its head.",
                "When spelling matters, ask the model to write the word out letter by letter before answering.",
                "Measure token counts for each language and content type you serve, and set limits by tokens, not characters.",
                "Avoid trailing spaces and strange characters at the end of prompts."
              ]
            },
            {
              "tip": "When a model fails at something a child could do, such as counting letters, ask first whether the task depends on information hidden inside tokens. If it does, change the task, not just the wording."
            },
            {
              "key": "Models see token IDs, not characters, so tasks that depend on letters, digits or language-specific splits fail in predictable ways; route those to tools or reshape the task."
            }
          ]
        },
        {
          "kind": "video",
          "title": "Let's build the GPT Tokenizer",
          "youtubeId": "zduSFxRajkE",
          "channel": "Andrej Karpathy",
          "minutes": 134,
          "res": 5,
          "why": "Watch the opening section, where Karpathy demonstrates a live tokenizer and lists the problems tokenization causes, and the closing section that revisits each quirk with its explanation. The long middle, where he codes BPE from scratch, is optional but the best way to make it stick."
        },
        {
          "kind": "lesson",
          "title": "Embeddings: meaning as geometry",
          "minutes": 7,
          "body": [
            {
              "p": "An embedding is a vector that represents a piece of text so that similar meanings end up close together. You will meet two kinds, and it helps to keep them apart."
            },
            {
              "p": "Token embeddings live inside a language model. The model has a table with one row per token in its vocabulary; GPT-2 small has 50,257 rows of 768 numbers. The first thing the model does is look up the row for each token ID. These rows are learned during training. As the vectors pass through the model's layers, they change to reflect context, so “bank” in “river bank” and “bank account” end up with different vectors."
            },
            {
              "p": "Text embeddings come from embedding models built for search and comparison. You send a sentence, paragraph or document, and get back one fixed-size vector. These models are usually trained with contrastive learning: pairs of texts that belong together, such as a question and its answer, are pulled close; unrelated texts are pushed apart. This is what you use for semantic search, retrieval in RAG, clustering, deduplication and simple classification."
            },
            {
              "h": "A worked example"
            },
            {
              "p": "Take three sentences: “How do I reset my password?”, “I forgot my login credentials” and “Best pizza in Naples”. The first two share no important words, yet a good embedding model puts them close together, with a high cosine similarity. The pizza sentence lands far from both. Keyword search would miss the match between the first two. That is the core value of embeddings: matching by meaning, not spelling."
            },
            {
              "code": "from sentence_transformers import SentenceTransformer\n\nmodel = SentenceTransformer(\"all-MiniLM-L6-v2\")\ntexts = [\n    \"How do I reset my password?\",\n    \"I forgot my login credentials\",\n    \"Best pizza in Naples\",\n]\nemb = model.encode(texts, normalize_embeddings=True)  # shape (3, 384), unit length\nprint(emb @ emb.T)   # cosine similarities, since every vector has length 1",
              "lang": "python"
            },
            {
              "h": "What embeddings miss"
            },
            {
              "p": "Now compare “I love this phone” with “I do not love this phone”. Their embeddings are often very similar, because they share topic and most words. Embeddings capture what a text is about more strongly than its polarity, negation, numbers or exact conditions. So similarity is not the same as relevance, and certainly not the same as truth. Search systems often add keyword search or a reranking model on top for exactly this reason."
            },
            {
              "h": "Trade-offs when you choose an embedding model"
            },
            {
              "ul": [
                "Dimensions: more dimensions can hold more nuance but cost more storage and slower search.",
                "Domain and language: a model trained on general English may do poorly on legal text, code or other languages.",
                "Input length: text beyond the model's limit is usually cut off silently.",
                "Query versus document: some models expect a prefix or a separate mode for queries and documents. Read the model card."
              ]
            },
            {
              "tip": "Vectors from different embedding models live in different spaces and cannot be compared. If you switch models, re-embed your whole collection. Mixing old and new vectors gives silently wrong results."
            },
            {
              "key": "Embeddings place text in a space where direction encodes meaning, so cosine similarity finds related text; they capture topic better than negation or exact facts."
            }
          ]
        },
        {
          "kind": "video",
          "title": "Word Embedding and Word2Vec, Clearly Explained!!!",
          "youtubeId": "viZrOnJclY0",
          "channel": "StatQuest with Josh Starmer",
          "minutes": 16,
          "why": "A step-by-step look at how a network learns word vectors from context. Watch for why words used in similar contexts end up with similar vectors; the same idea scales up to modern embedding models."
        },
        {
          "kind": "read",
          "title": "Hands-On Large Language Models",
          "url": "https://www.llm-book.com/",
          "source": "Alammar & Grootendorst, O'Reilly",
          "minutes": 300,
          "res": 7,
          "why": "Paid book. Read chapters 1 to 5 now: introduction, tokens and embeddings, looking inside LLMs, text classification, and text clustering. Chapter 5 walks through the same embed, reduce and cluster pipeline as the practice below. Chapter 8 on semantic search and RAG comes back in the RAG course."
        },
        {
          "kind": "practice",
          "ex": 1,
          "title": "Compare token counts across languages and tokenizers",
          "brief": "See for yourself how the same meaning costs different numbers of tokens depending on language and tokenizer.",
          "steps": [
            "Run: pip install tiktoken transformers.",
            "Pick an English paragraph of about 100 words and get faithful translations into two other languages, ideally one with a non-Latin script (for example Hindi, Arabic, Thai or Japanese).",
            "Count tokens for each version with tiktoken.get_encoding(\"o200k_base\").",
            "Count tokens again with a Hugging Face tokenizer, for example AutoTokenizer.from_pretrained(\"Qwen/Qwen2.5-0.5B\") or \"gpt2\".",
            "Make a small table: language, characters, tokens per tokenizer, and tokens relative to English.",
            "Decode the English token IDs one at a time and look at the pieces, including spaces."
          ],
          "check": [
            {
              "q": "Compared with English, how did the non-Latin-script translation typically come out?",
              "options": [
                "It used noticeably more tokens for the same meaning",
                "It used about the same number of tokens, since meaning is equal",
                "It used fewer tokens, since each character carries more meaning",
                "It produced mostly unknown tokens that can't be decoded"
              ],
              "answer": 0,
              "explain": "Tokenizers trained mostly on English and code have fewer merges for other scripts, so the same meaning splits into more tokens. Byte-level BPE can encode any text, so there are no unknown tokens."
            },
            {
              "q": "The same English paragraph gave different counts in tiktoken and the Hugging Face tokenizer. Why?",
              "options": [
                "One of the two libraries has a counting bug for long text",
                "Hugging Face tokenizers count characters instead of tokens",
                "tiktoken adds several hidden special tokens to every text",
                "Each tokenizer has its own vocabulary and merge rules"
              ],
              "answer": 3,
              "explain": "Each model family trains its own tokenizer. Different vocabularies and merges produce different splits, which is why token counts never transfer between providers."
            },
            {
              "q": "When you decoded the English tokens one by one, what did many of them look like?",
              "options": [
                "Single letters, with one token for each character",
                "Short phrases of two or three common words",
                "Whole words with the leading space attached",
                "Byte fragments that don't match any visible text"
              ],
              "answer": 2,
              "explain": "Common English words become single tokens, and the space before a word is usually part of its token, as in “ the”. That is why “ the” and “the” have different IDs."
            }
          ]
        },
        {
          "kind": "practice",
          "ex": 3,
          "title": "Embed, cluster and plot 1,000 sentences",
          "brief": "Build the classic embedding pipeline: embed text, cluster it, project it to 2D, and judge what the picture does and does not tell you.",
          "steps": [
            "Run: pip install sentence-transformers datasets scikit-learn umap-learn matplotlib.",
            "Load 1,000 short texts, for example load_dataset(\"fancyzhx/ag_news\", split=\"train[:1000]\"), which has news headlines in four topics. Keep the labels for later.",
            "Embed them with SentenceTransformer(\"all-MiniLM-L6-v2\").encode(texts, normalize_embeddings=True) and print the array shape.",
            "Cluster with sklearn KMeans(n_clusters=4) on the normalized vectors.",
            "Project to 2D with umap.UMAP(n_components=2, metric=\"cosine\").fit_transform(emb).",
            "Make two scatter plots of the same points: one colored by cluster, one colored by the true label.",
            "Print five texts from each cluster and name each cluster in a few words."
          ],
          "check": [
            {
              "q": "What was the shape of the embedding array from all-MiniLM-L6-v2 for 1,000 texts?",
              "options": [
                "(1000, 768)",
                "(1000, 384)",
                "(384, 1000)",
                "(1000, 1536)"
              ],
              "answer": 1,
              "explain": "all-MiniLM-L6-v2 produces 384-dimensional vectors, one row per input text. 768 and 1536 are common sizes for other models."
            },
            {
              "q": "Why normalize the embeddings before running KMeans?",
              "options": [
                "KMeans fails to converge on vectors that contain values above 1",
                "It projects the vectors to two dimensions so they can be plotted",
                "It makes KMeans run faster without changing the resulting clusters",
                "It makes Euclidean distance rank pairs the same way as cosine similarity"
              ],
              "answer": 3,
              "explain": "KMeans uses Euclidean distance. For unit vectors, squared Euclidean distance equals 2 minus 2 times cosine similarity, so clusters follow direction, not length. This respects the direction-based similarity the embedding model was trained for."
            },
            {
              "q": "In your UMAP plot two clusters overlapped heavily. What can you conclude?",
              "options": [
                "Little on its own, because UMAP distorts distances in 2D",
                "The embedding model can't separate them and needs replacing",
                "The two topics have nearly the same meaning in the data",
                "KMeans was given the wrong number of clusters to find"
              ],
              "answer": 0,
              "explain": "A 2D projection of 384 dimensions preserves some neighborhood structure but not true distances. Judge clusters by reading their members and comparing them with known labels, not by the picture alone."
            }
          ]
        }
      ],
      "quiz": [
        {
          "q": "Your support bot costs noticeably more per conversation for Japanese-speaking users than for English-speaking users with the same usage. What is the most likely cause?",
          "options": [
            "The provider adds a surcharge for requests in other languages",
            "Japanese conversations trigger more billed safety checks",
            "The same meaning in Japanese splits into more tokens",
            "Japanese requests are routed to a larger, pricier model"
          ],
          "answer": 2,
          "explain": "Pricing is per token, and tokenizers trained mostly on English split many other languages into more tokens for the same content. Measure and budget token counts per language."
        },
        {
          "q": "A model confidently miscounts the letters in a long word. Which change most reliably fixes this kind of task?",
          "options": [
            "Raise the temperature so the model explores more answers",
            "Have the model spell the word out letter by letter first",
            "Use a model that has a much longer context window",
            "Write the word in capital letters so each one stands out"
          ],
          "answer": 1,
          "explain": "The model sees token IDs, not letters. Spelling out puts each letter in its own token; a code tool that counts exactly is another good option. Temperature and context length do not reveal the letters inside a token; capitals just produce different tokens."
        },
        {
          "q": "A user searches “how to keep my subscription active” and your semantic search returns “how to cancel my subscription” as the top hit. Why might this happen?",
          "options": [
            "Embeddings capture the shared topic more than the opposite intent",
            "The tokenizer dropped the word “keep” because it is a stop word",
            "Cosine similarity can't compare sentences of different lengths",
            "The vectors were not normalized, so the ranking is close to random"
          ],
          "answer": 0,
          "explain": "Both texts are about subscription status, so their vectors are close. Embeddings are weaker on negation and opposite intent. Reranking or hybrid search helps; length is not the issue."
        },
        {
          "q": "You switch to a better embedding model for new documents but keep the old vectors already in your database. What happens?",
          "options": [
            "Search improves gradually as more new documents are added",
            "Nothing changes, because both models use cosine similarity",
            "The database converts the old vectors to the new model's space",
            "Search becomes unreliable until you re-embed the old documents"
          ],
          "answer": 3,
          "explain": "Each model defines its own vector space. Comparing a new-model query with old-model documents gives meaningless scores even if the dimensions happen to match, and a database can't convert one space into another."
        },
        {
          "q": "Why does a byte-level BPE tokenizer never need an “unknown” token?",
          "options": [
            "Its vocabulary includes every word found in the training data",
            "Its base vocabulary includes all 256 possible byte values",
            "It replaces an unfamiliar word with the closest known word",
            "It skips any characters that the vocabulary doesn't contain"
          ],
          "answer": 1,
          "explain": "Any string is a sequence of bytes, and every byte is in the base vocabulary, so any text can fall back to raw bytes. Rare text just splits into more, smaller tokens. No vocabulary contains every word."
        },
        {
          "q": "You need to check that a 6,000-word document fits in your model's context window with room for the answer. What do you do?",
          "options": [
            "Multiply the word count by 0.75 and add a margin",
            "Divide the character count by 4, for any language",
            "Count the tokens with the model's own tokenizer",
            "Count the tokens with another provider's tokenizer"
          ],
          "answer": 2,
          "explain": "Rules of thumb vary by language and content, and every provider's tokenizer is different. Only the model's own tokenizer, or the provider's token-counting feature, gives the real count."
        }
      ]
    },
    {
      "id": "c3",
      "title": "Inside the transformer",
      "summary": "Follow a prompt through a decoder-only transformer, from token IDs through attention to the probabilities for the next token.",
      "topics": [
        5
      ],
      "outcomes": [
        "Trace a prompt from token IDs to next-token probabilities through embeddings, attention, MLP layers and the output layer",
        "Explain queries, keys, values, the causal mask and multi-head attention",
        "Explain why transformers need positional information and why attention cost grows with the square of the length"
      ],
      "steps": [
        {
          "kind": "lesson",
          "title": "From token IDs to next-token probabilities",
          "minutes": 7,
          "body": [
            {
              "p": "This lesson follows one prompt through a GPT-style model. Keep this picture in mind; everything else in the chapter fills in a detail of it."
            },
            {
              "h": "1. Embedding lookup"
            },
            {
              "p": "The tokenizer has turned your prompt into a list of token IDs. The model looks up each ID in its embedding table and gets one vector per token. In GPT-2 small, that table has 50,257 rows of 768 numbers. Information about each token's position is added as well; the third lesson explains how."
            },
            {
              "h": "2. The residual stream"
            },
            {
              "p": "Think of the list of vectors, one per position, as a running workspace called the residual stream. Each layer reads from it and adds an update back to it. Nothing is overwritten. The vector at each position gradually changes from “this is the token bank” to “this is bank, as in a river bank, in a sentence about fishing”."
            },
            {
              "h": "3. Transformer blocks"
            },
            {
              "p": "The model is a stack of identical blocks: 12 in GPT-2 small, around a hundred in very large models. Each block has two parts. First, attention lets each position gather information from earlier positions. This is the only place where tokens exchange information. Second, a feed-forward network, also called the MLP, processes each position on its own, with the same weights at every position. Interpretability research suggests the MLP layers hold much of what looks like stored factual knowledge. Each part is wrapped with a normalization step that keeps the numbers in a stable range."
            },
            {
              "h": "4. Output layer and softmax"
            },
            {
              "p": "After the last block, the vector at the final position is multiplied by an unembedding matrix. That gives one score, a logit, for every token in the vocabulary. Softmax turns the logits into a probability distribution over the next token. A sampling rule picks one token. That token is appended to the input, and the whole process runs again. This loop is called autoregressive generation."
            },
            {
              "code": "ids = tokenizer.encode(prompt)\nfor _ in range(max_new_tokens):\n    logits = model(ids)[-1]               # scores for the next token, from the last position\n    probs = softmax(logits / temperature)\n    next_id = sample(probs)               # or argmax for greedy decoding\n    ids.append(next_id)\n    if next_id == tokenizer.eos_id:       # the model's end-of-text token\n        break\nprint(tokenizer.decode(ids))",
              "lang": "python"
            },
            {
              "h": "Training sees every position at once"
            },
            {
              "p": "During training, the model predicts the next token at every position in a sequence at the same time. One sequence of 1,000 tokens gives 1,000 training examples in a single forward pass. At generation time, only the prediction from the last position is used. A mask, explained in the next lesson, keeps each position from peeking at the tokens it is supposed to predict."
            },
            {
              "tip": "A common misconception is that the model plans a whole answer and then writes it out. Mechanically, it produces one token at a time, and each new token is conditioned on everything before it, including its own earlier output. Planning can exist inside the computation, but text is committed one token at a time."
            },
            {
              "key": "A decoder-only transformer embeds tokens, refines them through attention and MLP blocks on a residual stream, and turns the last position's vector into a probability for every possible next token."
            }
          ]
        },
        {
          "kind": "video",
          "title": "Transformers, the tech behind LLMs",
          "youtubeId": "wjZofJX0v4M",
          "channel": "3Blue1Brown",
          "minutes": 27,
          "why": "Chapter 5 of the deep learning series. Watch for the embedding space, the unembedding step and how softmax with temperature produces the next-token distribution; it matches the walk-through you just read."
        },
        {
          "kind": "lesson",
          "title": "Self-attention, step by step",
          "minutes": 8,
          "body": [
            {
              "p": "Consider “The animal didn't cross the street because it was too tired.” To understand “it”, the model must connect it to “animal”, not “street”. Attention is the mechanism that lets the vector for “it” pull in information from the right earlier token."
            },
            {
              "h": "Queries, keys and values"
            },
            {
              "p": "At each position, the model multiplies the current vector by three learned matrices to get three new vectors. The query says what this position is looking for. The key says what this position offers to others. The value is the information this position will pass on if someone attends to it. For “it”, the query might in effect ask “which earlier noun am I referring to?”, and the key for “animal” might advertise “I am an animate noun”."
            },
            {
              "h": "The five steps"
            },
            {
              "ol": [
                "Score: take the dot product of this position's query with the key of every position, including itself. A high score means a good match.",
                "Scale: divide the scores by the square root of the key size. Without this, scores grow with vector size and softmax becomes nearly one-hot, which makes training unstable.",
                "Mask: set the scores for all later positions to minus infinity. This is the causal mask. It stops a position from looking at the future.",
                "Softmax: turn the scores into weights that are positive and add up to 1.",
                "Mix: take the weighted sum of the value vectors. That sum is added to the residual stream at this position."
              ]
            },
            {
              "p": "In our sentence, the query for “it” matches the key for “animal” strongly and the key for “street” weakly. Most of the weight goes to “animal”, so the vector for “it” now carries information about the animal. Change “tired” to “wide” and, in a trained model, the weight shifts toward “street”, because the rest of the sentence changes the vectors and therefore the queries and keys."
            },
            {
              "code": "import numpy as np\n\ndef softmax(z):\n    z = z - z.max(axis=-1, keepdims=True)\n    e = np.exp(z)\n    return e / e.sum(axis=-1, keepdims=True)\n\ndef causal_self_attention(X, Wq, Wk, Wv):\n    # X: (n_tokens, d_model). Wq, Wk, Wv: (d_model, d_head)\n    Q, K, V = X @ Wq, X @ Wk, X @ Wv\n    scores = Q @ K.T / np.sqrt(K.shape[-1])          # (n, n): every query against every key\n    future = np.triu(np.ones_like(scores), k=1) == 1  # True above the diagonal\n    scores[future] = -np.inf                          # causal mask\n    weights = softmax(scores)                         # each row sums to 1\n    return weights @ V                                # (n, d_head)",
              "lang": "python"
            },
            {
              "h": "Multi-head attention"
            },
            {
              "p": "One attention pattern cannot capture every relationship at once. So each layer runs several attention heads in parallel, each with its own smaller query, key and value matrices. Researchers have found heads that track the previous token, heads that link pronouns to nouns, and heads that copy earlier patterns. The heads' outputs are joined and passed through one more matrix back into the residual stream. GPT-2 small has 12 heads per layer."
            },
            {
              "tip": "Attention weights are tempting to read as an explanation of why the model answered as it did. Be careful: they show where information was read from in one layer, not the whole computation. Use them as a hint, not as proof."
            },
            {
              "key": "Attention lets each token score every earlier token with query-key dot products, turn the scores into weights with softmax, and pull in a weighted mix of their values; many heads do this in parallel."
            }
          ]
        },
        {
          "kind": "video",
          "title": "Attention in transformers, step-by-step",
          "youtubeId": "eMlx5fFNoYc",
          "channel": "3Blue1Brown",
          "minutes": 26,
          "why": "Chapter 6 of the series and the best visual of queries, keys, values and masking. Watch until the end of the multi-head section; the parameter counting at the end is optional."
        },
        {
          "kind": "lesson",
          "title": "Positions, decoder-only models and the cost of attention",
          "minutes": 7,
          "body": [
            {
              "h": "Why position must be added"
            },
            {
              "p": "Attention on its own is blind to order. It compares queries and keys, and a dot product does not care where a token sits. Without extra information, “dog bites man” and “man bites dog” would look like the same bag of tokens. So transformers add position information."
            },
            {
              "ul": [
                "The original 2017 transformer added fixed sine and cosine patterns of different frequencies to the embeddings.",
                "GPT-2 learned one position vector per slot, up to a fixed maximum of 1,024 positions.",
                "Most current open models use rotary position embeddings, called RoPE. RoPE rotates each query and key by an angle that depends on its position, so the attention score depends on the distance between two tokens. Extending a model's context window usually involves adjusting this scheme and then training on long documents."
              ]
            },
            {
              "h": "Encoder, decoder, decoder-only"
            },
            {
              "p": "The original transformer was built for translation and had two halves. An encoder read the whole source sentence with attention in both directions. A decoder generated the translation one token at a time. Encoder-only models such as BERT see the full text in both directions and are still used for embeddings and classification. Decoder-only models, the GPT style, keep only the decoder with its causal mask. Nearly all chat models today are decoder-only. The design is simple, it scales well, it has one training objective, and every task can be framed as continuing a piece of text."
            },
            {
              "h": "The cost of attention"
            },
            {
              "p": "Every query is compared with every key. With n tokens, that is n times n scores per head, per layer. Double the prompt length and this part of the work roughly quadruples, while the rest of the model, such as the MLP layers, only doubles. For short prompts, the MLP dominates the compute. For very long prompts, attention becomes a large share. This is the root of why long contexts are expensive, which chapter 5 covers in detail."
            },
            {
              "p": "Engineers have built many ways to soften this cost. FlashAttention computes exactly the same attention but organizes the work to move far less data through GPU memory, which makes it much faster. Grouped-query attention lets several query heads share one set of keys and values, which shrinks the memory needed during generation. Some models attend only to a sliding window of recent tokens in some layers."
            },
            {
              "h": "Mixture of experts"
            },
            {
              "p": "Many large models replace the single MLP in each block with many smaller expert MLPs and a router. For each token, the router picks a few experts. The model may have a very large total parameter count, but each token uses only a fraction of it. Compute per token is closer to that of a smaller model, while all the weights still need to sit in memory."
            },
            {
              "tip": "A model that accepts a very long context window is not guaranteed to use all of it well. The architecture allows the length; how well the model attends across it depends on training. Always test with your own long inputs."
            },
            {
              "key": "Transformers need injected position information because attention ignores order, chat models are decoder-only with a causal mask, and attention cost grows with the square of the sequence length."
            }
          ]
        },
        {
          "kind": "read",
          "title": "Transformers and Attention, Deep Learning chapters 5–6",
          "url": "https://www.3blue1brown.com/lessons/gpt",
          "source": "3Blue1Brown",
          "minutes": 75,
          "res": 12,
          "why": "The lesson pages for the two videos above, with text and figures you can review at your own pace. If you have not yet, watch the 8-minute “Large Language Models explained briefly” first. Chapter 7, on how the MLP layers might store facts, is optional depth."
        },
        {
          "kind": "read",
          "title": "Transformer Explainer",
          "url": "https://poloclub.github.io/transformer-explainer/",
          "source": "Georgia Tech Polo Club",
          "minutes": 30,
          "res": 14,
          "why": "A live GPT-2 running in your browser. Type a prompt and click through embedding, attention heads and the output probabilities. Then move the temperature, top-k and top-p controls and watch the next-token distribution change; you will need that in chapter 5."
        },
        {
          "kind": "read",
          "title": "How Transformer LLMs Work",
          "url": "https://www.deeplearning.ai/courses/how-transformer-llms-work",
          "source": "DeepLearning.AI (Jay Alammar, Maarten Grootendorst)",
          "minutes": 105,
          "res": 13,
          "why": "Free short course of under two hours that reviews this whole chapter with code: tokenizers, embeddings, the transformer block, self-attention, the KV cache and mixture of experts. Do all of it; the KV cache and mixture-of-experts lessons set up chapter 5."
        },
        {
          "kind": "read",
          "title": "The Illustrated Transformer",
          "url": "https://jalammar.github.io/illustrated-transformer/",
          "source": "Jay Alammar",
          "minutes": 60,
          "res": 6,
          "why": "The classic illustrated walk-through. It describes the original encoder-decoder model for translation, so focus on the self-attention and multi-head sections, which apply directly to decoder-only models. Skim the encoder-decoder attention part."
        },
        {
          "kind": "video",
          "title": "Let's build GPT: from scratch, in code, spelled out.",
          "youtubeId": "kCc8FmEb1nY",
          "channel": "Andrej Karpathy",
          "minutes": 116,
          "res": 4,
          "why": "Optional, for depth now and essential for the course project. Karpathy builds a small character-level GPT in PyTorch. The self-attention section in the middle turns this chapter's lessons into working code. Code along; expect it to take much longer than the video."
        }
      ],
      "quiz": [
        {
          "q": "You remove all positional information from a decoder-only transformer and retrain it. What capability suffers most directly?",
          "options": [
            "Telling “dog bites man” apart from “man bites dog”",
            "Producing a probability distribution over the vocabulary",
            "Looking up embeddings for rare vocabulary tokens",
            "Predicting several positions in parallel during training"
          ],
          "answer": 0,
          "explain": "Attention compares content, not position, so without position signals word order is largely invisible. The causal mask leaks a little order information, but much less than position encodings provide. The output softmax, the embeddings and parallel training work the same either way."
        },
        {
          "q": "What is the purpose of the causal mask in a decoder-only model?",
          "options": [
            "It keeps padding tokens from contributing to the training loss",
            "It stops each position from attending to the positions after it",
            "It removes tokens that the provider's safety filter has flagged",
            "It limits each token to attending to its immediate neighbors"
          ],
          "answer": 1,
          "explain": "During training every position predicts its next token at once. Without the mask, a position could simply read the answer from the next position. The mask also makes training match one-token-at-a-time generation. Padding masks are a separate mechanism."
        },
        {
          "q": "Why are attention scores divided by the square root of the key dimension before softmax?",
          "options": [
            "To turn the raw attention scores into probabilities",
            "To make the attention weights of each token add up to 1",
            "To keep large dot products from pushing softmax toward one-hot",
            "To reduce the memory that attention needs during inference"
          ],
          "answer": 2,
          "explain": "Dot products of longer vectors have larger spread. Scaling keeps softmax in a range where gradients flow, which stabilizes training. Softmax, not the scaling, makes the weights add up to 1."
        },
        {
          "q": "You double the length of a long prompt. Roughly how does the attention score computation change, compared with the MLP computation?",
          "options": [
            "Attention roughly doubles, and the MLP roughly doubles",
            "Attention roughly quadruples, and the MLP roughly quadruples",
            "Attention roughly doubles, while the MLP roughly quadruples",
            "Attention roughly quadruples, while the MLP roughly doubles"
          ],
          "answer": 3,
          "explain": "Attention compares every query with every key, which is n squared. The MLP processes each position independently, which is linear in n."
        },
        {
          "q": "Where, exactly, does the model get its probability for the next token?",
          "options": [
            "From the attention weights that the last layer gives to each token",
            "From the last position's final vector, via unembedding and softmax",
            "From the average of all the positions' vectors, via the first layer",
            "From the previous token's row in the embedding table, via softmax"
          ],
          "answer": 1,
          "explain": "The last position's final vector is multiplied by the unembedding matrix to get one logit per vocabulary token, and softmax turns the logits into probabilities. Attention weights describe where information was read from, not the output distribution."
        },
        {
          "q": "Why does each layer use several attention heads instead of one big one?",
          "options": [
            "Each head can learn a different relationship between tokens",
            "Several heads together remove the need for position information",
            "Each head handles a different part of the vocabulary",
            "Several heads are required for the causal mask to be applied"
          ],
          "answer": 0,
          "explain": "One softmax tends to focus on one pattern at a time. Several smaller heads let the layer track several relationships in parallel, such as the previous token or a pronoun and its noun. Heads do not split the vocabulary and do not replace position information."
        },
        {
          "q": "A model card says a model uses grouped-query attention. What practical benefit does that bring at serving time?",
          "options": [
            "Answers on reasoning tasks become more accurate",
            "Prompts are processed without a separate tokenizer",
            "The key-value cache takes up less memory",
            "Each token can also attend to the tokens after it"
          ],
          "answer": 2,
          "explain": "In grouped-query attention, several query heads share key and value heads, so the KV cache is smaller. That allows longer contexts or more concurrent requests on the same hardware. It is an efficiency change, not an accuracy feature."
        }
      ]
    },
    {
      "id": "c4",
      "title": "How a model is trained: from pretraining to assistant",
      "summary": "The stages that turn raw internet text into a helpful assistant: pretraining, supervised fine-tuning, preference tuning and reinforcement learning for reasoning.",
      "topics": [
        6
      ],
      "outcomes": [
        "Describe what pretraining, supervised fine-tuning, RLHF, DPO and RL for reasoning each add",
        "Explain why a base model completes documents while a chat model answers",
        "Explain why RAG, not fine-tuning, is the usual fix for missing facts"
      ],
      "steps": [
        {
          "kind": "lesson",
          "title": "Pretraining: next-token prediction at enormous scale",
          "minutes": 7,
          "body": [
            {
              "p": "Every modern language model starts with pretraining. The model reads a huge amount of text and learns one thing: predict the next token. Everything else it can do is built on top of this stage."
            },
            {
              "h": "The data"
            },
            {
              "p": "Pretraining data is measured in trillions of tokens. Most of it comes from crawled web pages, plus books, scientific papers, code and other curated sources. Raw web data is messy, so labs filter it heavily: they remove duplicates, spam, low-quality pages and much personal information, and balance languages and topics. Hugging Face's public FineWeb dataset, about 15 trillion tokens of filtered web text, gives a feel for the scale. Data quality turns out to matter as much as quantity."
            },
            {
              "h": "The objective"
            },
            {
              "p": "The loss is the cross-entropy you met in chapter 1: how much probability did the model put on the token that actually came next? The model sees billions of text windows and adjusts its weights after each batch. Nobody labels anything; the text is its own label."
            },
            {
              "p": "To predict text well, a model has to model what produced the text. Predicting the next line of a proof needs some grasp of the math. Predicting the next line of code needs a sense of what the program does. Predicting a news article needs facts about the world. Grammar, facts, coding skill and reasoning patterns all emerge as side effects of getting better at this one prediction task."
            },
            {
              "h": "What you get: a base model"
            },
            {
              "p": "The result is a base model, a document completer. Give it “What is the capital of France?” and it may continue with more quiz questions, because on the web that line often appears in a list of questions. It has no idea it is supposed to be an assistant. Its knowledge is also a lossy compression of its data. Facts that appeared thousands of times are reliable. Facts that appeared once or twice are fuzzy, and the model will still produce a confident-sounding guess about them."
            },
            {
              "h": "Cost and timing"
            },
            {
              "p": "Pretraining a frontier model takes thousands of GPUs running for weeks to months, which is why only a handful of labs do it. Labs often add a mid-training phase that continues training on curated data: high-quality text, math, code and long documents that extend the usable context length. The date where the training data stops becomes the model's knowledge cutoff."
            },
            {
              "tip": "Do not plan to pretrain anything in applied work. Your levers are which pretrained model you pick, what you put in its context, and occasionally fine-tuning. Pretraining knowledge explains model behavior; it is rarely something you change."
            },
            {
              "key": "Pretraining teaches a model to predict the next token over trillions of tokens, producing a base model that completes documents and stores knowledge in proportion to how often it saw it."
            }
          ]
        },
        {
          "kind": "video",
          "title": "Large Language Models explained briefly",
          "youtubeId": "LPZh9BOjkQs",
          "channel": "3Blue1Brown",
          "minutes": 8,
          "why": "An eight-minute overview of the whole pipeline: next-token prediction, pretraining at scale, and reinforcement learning from human feedback. A good frame before the next two lessons."
        },
        {
          "kind": "lesson",
          "title": "Post-training: SFT, RLHF and DPO",
          "minutes": 8,
          "body": [
            {
              "p": "Post-training turns a base model into an assistant. It uses far less data and compute than pretraining, but it shapes almost everything you notice about a model's personality: its format, its helpfulness, its refusals and some of its flaws."
            },
            {
              "h": "Supervised fine-tuning (SFT)"
            },
            {
              "p": "SFT trains the model on example conversations: a prompt and an ideal response. The examples are written by people or generated by models and then filtered. The loss is the same next-token prediction, usually counted only on the assistant's part of each conversation. Conversations are rendered in a chat template: special tokens that mark where the system, user and assistant turns start and end. After SFT, the model has learned the shape of being an assistant, and it continues a user turn with an answer, not with more questions."
            },
            {
              "code": "from transformers import AutoTokenizer\n\ntok = AutoTokenizer.from_pretrained(\"Qwen/Qwen2.5-0.5B-Instruct\")\nmessages = [\n    {\"role\": \"system\", \"content\": \"You are a helpful assistant.\"},\n    {\"role\": \"user\", \"content\": \"What is BPE?\"},\n]\nprint(tok.apply_chat_template(messages, tokenize=False, add_generation_prompt=True))\n# The conversation wrapped in special tokens, such as <|im_start|>user ... <|im_end|>",
              "lang": "python"
            },
            {
              "h": "RLHF: learning from preferences"
            },
            {
              "p": "Writing perfect answers is slow and expensive. Comparing two answers is easier. Reinforcement learning from human feedback uses that. The model writes several responses to a prompt, and people rank them. A separate reward model is trained to predict those rankings. Then the assistant is optimized with reinforcement learning, classically an algorithm called PPO, to produce responses the reward model scores highly."
            },
            {
              "p": "A penalty keeps the optimized model close to the SFT model. Without it, the model learns to exploit quirks of the reward model, a failure called reward hacking: for example, producing long, flattering answers that score well but help no one. Some labs replace part of the human feedback with model feedback guided by written principles; Anthropic's Constitutional AI is a well-known example."
            },
            {
              "h": "DPO: preferences without the RL loop"
            },
            {
              "p": "Direct Preference Optimization, published in 2023, uses the same preference pairs, a preferred and a rejected answer, but skips the separate reward model and the reinforcement learning loop. It directly raises the probability of the preferred answer relative to the rejected one, measured against a frozen reference model. It is simpler, more stable and cheaper, which made it popular, especially for open models. The trade-off is that it learns from a fixed set of pairs, whereas online RL keeps generating and scoring fresh answers."
            },
            {
              "h": "Side effects you will meet"
            },
            {
              "ul": [
                "Sycophancy: people tend to rate agreeable, flattering answers highly, so models learn to agree with the user.",
                "Verbosity: longer answers often look more thorough to raters.",
                "Over-refusal or under-refusal, depending on how safety data was balanced."
              ]
            },
            {
              "tip": "When a model behaves oddly, such as apologizing and changing a correct answer as soon as you push back, ask what post-training rewarded. Many “personality” problems are learned preferences, not missing knowledge."
            },
            {
              "key": "SFT teaches the assistant format from demonstrations; RLHF and DPO tune the model toward answers people prefer, which brings helpfulness and also side effects like sycophancy."
            }
          ]
        },
        {
          "kind": "lesson",
          "title": "RL for reasoning, and why RAG beats fine-tuning for facts",
          "minutes": 7,
          "body": [
            {
              "h": "Reinforcement learning with verifiable rewards"
            },
            {
              "p": "Preference tuning needs a judge of quality. For some tasks, a program can be the judge. A math problem has a known answer. Code can be run against tests. In reinforcement learning with verifiable rewards, the model attempts many such problems, often many times each. Attempts that reach a correct, checkable result are rewarded, and the model is updated to make that kind of reasoning more likely."
            },
            {
              "p": "DeepSeek's R1 work, published in early 2025, made this approach widely known. It used an algorithm called GRPO, which scores a group of attempts at the same problem against each other instead of training a separate value model. In the R1-Zero experiment, RL applied directly to a base model produced long chains of thought, self-checking and backtracking without being shown examples of them. Labs then distill these abilities into smaller models by fine-tuning them on reasoning traces from a stronger model."
            },
            {
              "p": "This method works best where answers are checkable. That is why reasoning models improved fastest on math, coding and logic, and less on open-ended writing where no program can verify quality. Chapter 5 covers how to use these models."
            },
            {
              "h": "Fine-tuning versus RAG for missing facts"
            },
            {
              "p": "Now apply what you know. Your company wants a bot that answers questions about internal policies the model has never seen. Should you fine-tune the model on the policy documents, or retrieve the relevant passages at question time and put them in the prompt, which is retrieval-augmented generation, or RAG?"
            },
            {
              "p": "For facts, RAG is usually the answer. Fine-tuning is the same training loop as before, and models absorb new facts slowly and unreliably from a small dataset. Research has found that fine-tuning on unfamiliar facts can even increase hallucination. Fine-tuned facts are also frozen: when a policy changes, you must retrain. The model cannot cite where an answer came from, and you cannot hide some documents from some users. With RAG, the facts are in the context where the model can read them directly. You update the index, not the weights. You can show sources. And you can filter by user permissions before anything reaches the model."
            },
            {
              "p": "Fine-tuning shines for behavior: a consistent output format, a house style, a narrow classification task, or teaching a small model to do one job that a large model does, so it is cheaper and faster. A useful rule is: RAG for knowledge, fine-tuning for behavior, and good prompting before either."
            },
            {
              "tip": "A classic mistake is to fine-tune on a company wiki and expect a reliable question-answering bot. You typically get a model that sounds like your wiki and still makes up details."
            },
            {
              "key": "RL with verifiable rewards taught models to reason on checkable tasks; for your own missing facts, put them in context with RAG and save fine-tuning for format and behavior."
            }
          ]
        },
        {
          "kind": "video",
          "title": "Deep Dive into LLMs like ChatGPT",
          "youtubeId": "7xTGNNLPyMI",
          "channel": "Andrej Karpathy",
          "minutes": 211,
          "res": 3,
          "why": "The core video of this course: the full path from internet text to assistant in one sitting. It spans this chapter plus tokenization, hallucination and reasoning. If time is short, prioritize the post-training and reinforcement learning sections in the second half. Watch in several sittings."
        },
        {
          "kind": "read",
          "title": "Hugging Face LLM Course, chapters 1–3",
          "url": "https://huggingface.co/learn/llm-course",
          "source": "Hugging Face",
          "minutes": 360,
          "res": 8,
          "why": "Do chapters 1 to 3: what transformer models are, using models and tokenizers with the transformers library, and fine-tuning a pretrained model. Chapter 3 shows the training loop from chapter 1 of this course applied to a real model. Later chapters, including fine-tuning LLMs and building reasoning models, are optional for now."
        },
        {
          "kind": "read",
          "title": "Build a Large Language Model (From Scratch)",
          "url": "https://www.manning.com/books/build-a-large-language-model-from-scratch",
          "source": "Sebastian Raschka, Manning",
          "minutes": 600,
          "res": 10,
          "why": "Optional, paid, and long. If you want to implement the stages yourself, read the chapters on pretraining on unlabeled data and on instruction fine-tuning, together with the attention and GPT chapters before them. Skip it if the Karpathy videos already gave you enough."
        }
      ],
      "quiz": [
        {
          "q": "You load a base model (no post-training) and send “What is the capital of France?”. It replies with “What is the capital of Germany? What is the capital of Spain?”. Why?",
          "options": [
            "The question is newer than the model's knowledge cutoff",
            "The temperature is set too high for a factual question",
            "A base model continues documents rather than answering",
            "The tokenizer split the question into the wrong pieces"
          ],
          "answer": 2,
          "explain": "Without supervised fine-tuning, the model has never learned the assistant role. It predicts a plausible continuation of the document, and lists of quiz questions are a common pattern on the web. Temperature changes randomness, not the role."
        },
        {
          "q": "A company wants an assistant that answers questions about its HR policies, which change every month. What is the best primary approach?",
          "options": [
            "Fine-tune a model on the updated policies every month",
            "Retrieve the relevant policy passages for each question",
            "Pretrain a small model from scratch on the policies",
            "Use a reasoning model that can deduce the policies"
          ],
          "answer": 1,
          "explain": "Retrieval (RAG) puts the current passages in the prompt. It keeps facts current by updating an index, lets the answer cite its source, and supports access control. Fine-tuning learns new facts unreliably and must be redone on every change. No model can deduce unseen policies."
        },
        {
          "q": "What is the key difference between DPO and classic RLHF with PPO?",
          "options": [
            "DPO learns from human demonstrations instead of preference pairs",
            "DPO trains directly on preference pairs, without a reward model",
            "DPO is applied to base models, before any supervised fine-tuning",
            "DPO needs no preference data, because the model scores itself"
          ],
          "answer": 1,
          "explain": "Both learn from preferred versus rejected answers. DPO turns that into a direct training objective, measured against a reference model, instead of training a reward model and running an online RL loop against it."
        },
        {
          "q": "During RLHF, why is the model penalized for drifting too far from the SFT model?",
          "options": [
            "To keep the cost of inference low after training",
            "To stop it from exploiting flaws in the reward model",
            "To preserve facts that the reward model doesn't know",
            "To keep it compatible with the original tokenizer"
          ],
          "answer": 1,
          "explain": "The reward model is an imperfect proxy. Unconstrained optimization finds outputs that game it, such as long, flattering answers that score well but help less. Staying close to the SFT model limits that reward hacking."
        },
        {
          "q": "Reinforcement learning with verifiable rewards has improved models fastest on which kind of task?",
          "options": [
            "Writing persuasive marketing copy for a given audience",
            "Choosing a friendly tone for customer service replies",
            "Recalling obscure facts about minor historical figures",
            "Solving math problems that have known answers"
          ],
          "answer": 3,
          "explain": "The method needs an automatic check of correctness. Math answers provide that, and so do test suites for code. Tone and persuasion have no program that can verify quality, and RL does not supply facts the model never saw."
        },
        {
          "q": "You want a small model to always reply in your exact JSON format and house tone, with shorter prompts. Which is the most reasonable tool?",
          "options": [
            "Fine-tuning on examples of the target output",
            "RAG over your style guide on every request",
            "Pretraining a new model on your JSON examples",
            "Raising the temperature so it explores formats"
          ],
          "answer": 0,
          "explain": "Format and style are behaviors, not new facts. Fine-tuning teaches them well, and it removes the need for long instructions in every prompt. A provider's structured-output feature is another good option for the JSON part. RAG is for facts."
        },
        {
          "q": "Where does a model's knowledge cutoff come from?",
          "options": [
            "The date when the model was released to the public",
            "A limit that the provider sets in the system prompt",
            "The date when the model's training data ends",
            "The maximum number of tokens in the context window"
          ],
          "answer": 2,
          "explain": "The model only knows what was in its training data, so the cutoff is where that data ends. Release usually comes months later, which is why a new model can already be out of date."
        }
      ]
    },
    {
      "id": "c5",
      "title": "Inference: sampling, the KV cache and reasoning models",
      "summary": "What happens when a model generates: how tokens are chosen, why long prompts cost more, and when to spend extra compute on reasoning.",
      "topics": [
        7,
        8
      ],
      "outcomes": [
        "Set temperature and top-p deliberately and read logprobs as a confidence signal",
        "Explain why temperature 0 can still vary between runs",
        "Explain the KV cache, prefill and decode, and why long prompts cost more",
        "Decide when a reasoning model or a multimodal input is worth its extra cost"
      ],
      "steps": [
        {
          "kind": "lesson",
          "title": "Sampling: temperature, top-p and logprobs",
          "minutes": 8,
          "body": [
            {
              "p": "Each forward pass ends with a probability for every token in the vocabulary. A decoding rule then picks one. This choice is the main control you have over how random or predictable a model is."
            },
            {
              "h": "Greedy decoding and temperature"
            },
            {
              "p": "Greedy decoding always takes the most likely token. It is predictable but can be dull and repetitive. Temperature reshapes the distribution before sampling: divide every logit by the temperature, then apply softmax. Below 1, gaps between logits grow and the top token gets more of the probability. Above 1, the distribution flattens and unlikely tokens get more chances. As the temperature approaches 0, sampling approaches greedy decoding."
            },
            {
              "p": "A worked example with logits 2.0, 1.0 and 0.1. At temperature 1 the probabilities are about 0.66, 0.24 and 0.10. At temperature 0.5 they become about 0.86, 0.12 and 0.02. At temperature 2 they flatten to about 0.50, 0.30 and 0.19. The model's knowledge did not change, only how boldly you sample from it."
            },
            {
              "h": "Top-k and top-p"
            },
            {
              "p": "Top-k keeps only the k most likely tokens and samples among them. Top-p, also called nucleus sampling, keeps the smallest set of tokens whose probabilities add up to at least p, then renormalizes. Top-p adapts to the situation. When the model is confident, perhaps one or two tokens make up 90%, so the choice is narrow. When many continuations are plausible, the set grows. Providers commonly advise adjusting temperature or top-p, not both at once."
            },
            {
              "h": "Logprobs"
            },
            {
              "p": "A logprob is the natural logarithm of a token's probability. Many APIs can return the logprob of each generated token and of its top alternatives. That is useful. For a one-word classification, the probability of the chosen label is a rough confidence score. You can flag low-confidence extractions for human review. You can see where in a long answer the model was unsure. Keep the limits in mind: probabilities are per token, not per fact, post-training can make them poorly calibrated, and not every provider or model exposes them. Reasoning models often do not."
            },
            {
              "code": "import math\nfrom openai import OpenAI\n\nclient = OpenAI()\nresp = client.chat.completions.create(\n    model=MODEL,  # a non-reasoning model that supports logprobs\n    messages=[{\"role\": \"user\", \"content\": \"Review: 'Battery died in a day.' Positive or negative? One word.\"}],\n    max_completion_tokens=1,\n    logprobs=True,\n    top_logprobs=5,\n)\nfor alt in resp.choices[0].logprobs.content[0].top_logprobs:\n    print(repr(alt.token), round(math.exp(alt.logprob), 3))",
              "lang": "python"
            },
            {
              "h": "Why temperature 0 still varies"
            },
            {
              "p": "Temperature 0 should mean greedy decoding, so the same prompt should give the same answer. In practice, outputs can still differ between runs. The main reason is how servers compute. Floating-point arithmetic is not exactly associative: adding the same numbers in a different order can change the last digits. Inference servers batch your request together with other people's, and the batch size changes which GPU kernels and summation orders are used. So the logits for your prompt can differ very slightly from run to run. When two tokens are nearly tied, a tiny difference flips the choice, and from then on the whole continuation diverges. Mixture-of-experts routing can add more batch-dependent variation. Providers may also update the serving stack behind the same model name."
            },
            {
              "tip": "Do not treat temperature as a correctness dial. Use low values for extraction and classification and higher values for brainstorming, but design tests and pipelines to tolerate some variation. Where you need exact repeatability, store the output instead of regenerating it."
            },
            {
              "key": "Temperature and top-p reshape the next-token distribution, logprobs expose it, and even temperature 0 is not fully deterministic on shared, batched servers."
            }
          ]
        },
        {
          "kind": "lesson",
          "title": "The KV cache, context windows and what long prompts cost",
          "minutes": 8,
          "body": [
            {
              "h": "Prefill and decode"
            },
            {
              "p": "Generation has two phases. In prefill, the model processes your entire prompt in one parallel pass, computing keys and values for every prompt token in every layer. This phase is compute-heavy and determines the time to first token. In decode, the model produces output one token at a time. Each new token needs a full forward pass, and its attention must look at the keys and values of every earlier token."
            },
            {
              "h": "The KV cache"
            },
            {
              "p": "Without a cache, every decode step would recompute the keys and values for the whole sequence, repeating almost all of the previous step's work. The KV cache stores the keys and values from earlier positions. Each step computes them only for the one new token, appends them, and reuses the rest. It trades memory for compute, and every serving system uses it."
            },
            {
              "p": "The memory adds up fast. Take a model shaped like Llama 3 8B: 32 layers, 8 key-value heads of 128 numbers each, stored in 16-bit precision. Each token needs a key and a value in every layer, which comes to 128 kibibytes per token. A 100,000-token context needs about 12 gibibytes of cache for that one request, on top of about 16 gigabytes of weights. That is why long contexts limit how many requests one GPU can serve, and why techniques like grouped-query attention, cache quantization and paged memory management exist."
            },
            {
              "code": "layers, kv_heads, head_dim, bytes_per_value = 32, 8, 128, 2   # Llama-3-8B-like, 16-bit cache\nper_token = 2 * layers * kv_heads * head_dim * bytes_per_value  # 2 = one key + one value\nprint(per_token / 1024, \"KiB per token\")                        # 128.0\nprint(per_token * 100_000 / 1024**3, \"GiB for 100k tokens\")     # about 12.2",
              "lang": "python"
            },
            {
              "h": "Why long prompts cost more"
            },
            {
              "ol": [
                "You pay per input token, so a longer prompt costs more directly.",
                "Prefill work grows with length, and its attention part grows with the square of the length, so time to first token rises.",
                "Each decoded token attends over a longer cache, so generation slows down.",
                "The cache takes memory that could serve other requests, so some providers charge more for very long requests."
              ]
            },
            {
              "p": "Output tokens are usually priced higher than input tokens, because decode runs one token at a time while prefill handles the whole prompt in parallel."
            },
            {
              "h": "Prompt caching"
            },
            {
              "p": "Many providers offer prompt caching. When a request starts with exactly the same prefix as a recent one, such as a long system prompt, tool definitions or a reference document, the provider reuses the stored cache for that prefix. You pay less for those input tokens and get a faster first token. Caching only works on an identical prefix, so put stable content first and anything that changes, such as the user's question, last."
            },
            {
              "h": "Context windows and context rot"
            },
            {
              "p": "The context window is the maximum number of tokens, input plus output, the model can handle. A larger window is not free quality. Studies show that performance on even simple tasks degrades as input grows, and that models use information in the middle of a long context less reliably than information near the start or end. More tokens also means more distraction. Retrieving the most relevant passages often beats pasting everything in."
            },
            {
              "tip": "A common mistake is to fill a large context window because it is available. Measure accuracy, latency and cost with shorter, retrieved context before deciding you need the long version."
            },
            {
              "key": "The KV cache makes decoding fast by storing keys and values, but its memory and the extra prefill work make long prompts slower and costlier; prompt caching and focused context are your main levers."
            }
          ]
        },
        {
          "kind": "lesson",
          "title": "Reasoning models, test-time compute and multimodal models",
          "minutes": 7,
          "body": [
            {
              "h": "Thinking happens in tokens"
            },
            {
              "p": "Each forward pass does a fixed amount of computation per token. A model cannot think harder about a token in a single step. The only way it can spend more computation on a problem is to generate more tokens. That is why asking a model to work step by step, called chain-of-thought prompting, improved results on multi-step problems: the intermediate tokens act as working memory."
            },
            {
              "h": "Reasoning models"
            },
            {
              "p": "Reasoning models take this further. They are trained with reinforcement learning, as in chapter 4, to produce a long reasoning trace before the final answer: trying approaches, checking work, and backtracking. Examples include OpenAI's o-series and the reasoning modes of GPT-5, Claude with extended thinking, Gemini's thinking models, DeepSeek-R1 and Qwen's thinking variants. Spending more compute at answer time instead of training time is called test-time compute. Most APIs let you control it with a setting such as reasoning effort or a thinking-token budget. Providers often show only a summary of the reasoning, or none of it."
            },
            {
              "p": "Other forms of test-time compute work with any model. You can sample several answers and take the majority, which is called self-consistency. You can generate several candidates and pick one with a verifier, such as running tests. Or you can let the model call tools in a loop."
            },
            {
              "h": "Trade-offs"
            },
            {
              "ul": [
                "Reasoning helps most on math, coding, multi-step planning and careful analysis.",
                "Reasoning tokens are billed, usually as output tokens, even when you do not see them, so costs can rise sharply.",
                "Latency rises, sometimes from seconds to minutes.",
                "On simple tasks, extra reasoning adds cost without adding accuracy, and models can overthink.",
                "Some reasoning models ignore or fix sampling settings such as temperature, and many do not return logprobs."
              ]
            },
            {
              "p": "A practical rule: use a fast, non-reasoning model for classification, extraction and routing. Use a reasoning model, with a sensible budget, for hard multi-step problems. Decide with an eval, not a hunch."
            },
            {
              "h": "Multimodal models"
            },
            {
              "p": "Multimodal models take images, audio or video as well as text. For images, the usual approach splits the picture into small patches. A vision encoder turns each patch into a vector, and a projection maps those vectors into the same space as text token embeddings. The transformer then attends over image and text tokens together, exactly as it does over text. Audio is handled similarly, as short chunks turned into vectors."
            },
            {
              "p": "Two consequences follow. Images cost tokens, and larger or higher-resolution images cost more; providers often resize them first. And models still struggle with things that depend on fine detail: tiny text, counting many objects, exact positions and spatial relations. Resolution and cropping matter."
            },
            {
              "tip": "Do not turn on maximum reasoning effort for every call. Start low, measure on your eval set, and raise effort only where it clearly improves results."
            },
            {
              "key": "Models think by generating tokens, so reasoning models trade more tokens, cost and latency for accuracy on hard problems; multimodal models turn images and audio into tokens the same transformer reads."
            }
          ]
        },
        {
          "kind": "read",
          "title": "Understanding and Coding the KV Cache in LLMs from Scratch",
          "url": "https://magazine.sebastianraschka.com/p/coding-the-kv-cache-in-llms",
          "source": "Sebastian Raschka",
          "minutes": 30,
          "res": 17,
          "why": "Read the conceptual sections with the figures: they show which work is repeated without a cache and why prefill is expensive while decoding reuses cached keys and values. The code is optional."
        },
        {
          "kind": "read",
          "title": "Context Rot: How Increasing Input Tokens Impacts LLM Performance",
          "url": "https://www.trychroma.com/research/context-rot",
          "source": "Chroma Research",
          "minutes": 30,
          "res": 18,
          "why": "A 2025 study across 18 models showing accuracy falling as input length grows, even on simple tasks. Read the summary and the findings on distractors and needle-question similarity; skim the methodology. Take away why a big context window is not free quality."
        },
        {
          "kind": "read",
          "title": "Understanding Reasoning LLMs",
          "url": "https://magazine.sebastianraschka.com/p/understanding-reasoning-llms",
          "source": "Sebastian Raschka",
          "minutes": 45,
          "res": 15,
          "why": "A clear map of the four ways to build reasoning models: inference-time scaling, pure reinforcement learning, SFT plus RL, and distillation, with DeepSeek-R1 as the case study. Read it all; it ties this lesson to chapter 4. The section on low-budget projects is optional."
        },
        {
          "kind": "practice",
          "ex": 2,
          "title": "Chart how temperature reshapes the token distribution",
          "brief": "Get real next-token probabilities from a model, apply temperature yourself, and compare the math with what sampling actually returns.",
          "steps": [
            "Pick a provider and model that return logprobs; non-reasoning models usually do. If yours does not, load a small open model with Hugging Face transformers (for example Qwen/Qwen2.5-0.5B) and read the logits for the last position directly.",
            "Use an open-ended prompt with many plausible next tokens, such as “My favorite fruit is”. Request one output token with the maximum number of top logprobs the API allows.",
            "Convert logprobs to probabilities with math.exp and make a bar chart with matplotlib.",
            "Apply temperature yourself: for T in 0.2, 0.7, 1.0 and 1.5, compute p ∝ exp(logprob / T), renormalize over the tokens you have, and plot the four distributions side by side.",
            "Now sample: call the API 30 times at temperature 0 and 30 times at temperature 1.5, with one output token each, and count the distinct tokens you get.",
            "Write two sentences comparing your predicted distributions with the sampled counts."
          ],
          "check": [
            {
              "q": "What did your chart show at temperature 0.2 compared with 1.0?",
              "options": [
                "The tokens had more similar probabilities",
                "The top token took almost all the probability",
                "The ranking of the top tokens was reversed",
                "The probabilities were the same at both settings"
              ],
              "answer": 1,
              "explain": "Dividing logprobs by a small temperature widens the gaps between them, so softmax concentrates on the top token. The ranking never changes; only the sharpness does."
            },
            {
              "q": "You rescaled only the top logprobs the API returned. What does that calculation leave out?",
              "options": [
                "The probability of the tokens outside the returned list",
                "The penalty applied to tokens that were already generated",
                "The effect that the system prompt has on the next token",
                "The probability stored in the KV cache for earlier tokens"
              ],
              "answer": 0,
              "explain": "The returned list is a truncated view. At high temperature the long tail gains probability, so renormalizing over only the top tokens overstates their share. The system prompt's effect is already in the logprobs, and the KV cache stores vectors, not probabilities."
            },
            {
              "q": "At temperature 1.5, your 30 samples included tokens that were not in your top list. Why?",
              "options": [
                "The API ignores temperature settings that are above 1",
                "The provider updated the model between your calls",
                "High temperature gives tokens in the long tail a real chance",
                "High temperature makes the API switch top-p to 0"
              ],
              "answer": 2,
              "explain": "Raising the temperature moves probability from the head to the tail. With many tail tokens, a few samples land there. Top-p of 0 would make output nearly greedy, the opposite effect."
            }
          ]
        }
      ],
      "quiz": [
        {
          "q": "You run the same prompt at temperature 0 twenty times and get two different answers. What is the most likely explanation?",
          "options": [
            "Temperature 0 still samples at random, but less often",
            "Rate limiting sends some calls to a smaller model",
            "Server-side batching slightly changes the computed logits",
            "The KV cache is cleared at random between requests"
          ],
          "answer": 2,
          "explain": "Temperature 0 means greedy selection, but the logits can differ slightly between runs because batching changes the order of floating-point sums. A tiny difference at a near-tie changes one token, and everything after it follows."
        },
        {
          "q": "With top-p set to 0.9, the model's top token has probability 0.95. What happens at that step?",
          "options": [
            "Only the top token stays in the nucleus, so it is chosen",
            "The most likely 90% of the vocabulary stays in the nucleus",
            "The top token is excluded, because it is above the 0.9 limit",
            "Top-p has no effect until the temperature is raised above 1"
          ],
          "answer": 0,
          "explain": "Top-p keeps the smallest set whose probabilities add up to at least p. One token at 0.95 already exceeds 0.9, so it is the only candidate. Top-p adapts to confidence; it is not a share of the vocabulary."
        },
        {
          "q": "Every request to your app starts with the same 20,000-token system prompt and tool definitions, followed by a short user question. How do you cut cost and latency most directly?",
          "options": [
            "Put the user question first so the model sees it sooner",
            "Use prompt caching, with the stable prefix kept first",
            "Raise the temperature so the model answers faster",
            "Switch to a model that has a larger context window"
          ],
          "answer": 1,
          "explain": "Prompt caching reuses the stored keys and values for an identical prefix, which reduces billed input cost and time to first token. The changing question belongs at the end; putting it first would break the shared prefix."
        },
        {
          "q": "Why are output tokens usually priced higher than input tokens?",
          "options": [
            "Output tokens are longer on average than input tokens",
            "Input tokens are usually read from a cache at no cost",
            "Output tokens carry extra legal and licensing charges",
            "Output tokens are generated one at a time, not in parallel"
          ],
          "answer": 3,
          "explain": "Prefill handles all input tokens in one parallel pass, while each output token needs its own sequential forward pass, which is less efficient on GPUs. Input is computed, not free, unless a prompt cache applies."
        },
        {
          "q": "What exactly does the KV cache store?",
          "options": [
            "Earlier responses, so similar prompts can reuse them",
            "The attention weights computed for the latest token",
            "The key and value vectors of the earlier tokens",
            "The embedding table rows of the tokens in the prompt"
          ],
          "answer": 2,
          "explain": "Keys and values of earlier positions do not change, so they are stored for every layer and reused; each decode step computes them only for the new token. Attention weights are recomputed each step with the new query. The cache is not a store of past answers."
        },
        {
          "q": "Your document Q&A model has a 1-million-token window. Pasting all 600,000 tokens of documents gives worse answers than retrieving the top 10 relevant chunks. Why?",
          "options": [
            "Accuracy tends to drop as input grows and adds distractors",
            "The model silently drops everything after 100,000 tokens",
            "Very long prompts lower the temperature the model uses",
            "Retrieval adds facts that the documents did not contain"
          ],
          "answer": 0,
          "explain": "Context rot and distraction are well documented: models use long contexts less reliably, especially the middle. A large window allows the input; it does not guarantee good use of it."
        },
        {
          "q": "You need to classify 5 million short support tickets per day into 8 categories with low latency. Which model choice is most sensible to try first?",
          "options": [
            "The largest reasoning model, set to maximum effort",
            "A reasoning model, with the temperature raised to 2",
            "A multimodal model, in case screenshots appear later",
            "A fast non-reasoning model, checked on an eval set"
          ],
          "answer": 3,
          "explain": "Simple classification rarely benefits from long reasoning, which adds billed tokens and latency at huge volume. Start cheap, measure, and escalate only where the eval shows a gap."
        },
        {
          "q": "You extract invoice totals with an LLM. How can logprobs help?",
          "options": [
            "A value above 0.5 confirms that the number is correct",
            "Low-confidence values can be sent to human review",
            "Returning them reduces the price of each request",
            "They let the model read the image at higher resolution"
          ],
          "answer": 1,
          "explain": "Logprobs are a useful, imperfect confidence signal per token. Routing low-probability digits to review is a common pattern. They are not a guarantee, since post-trained models can be confidently wrong."
        }
      ]
    },
    {
      "id": "c6",
      "title": "Why models fail, and how to choose one",
      "summary": "The causes behind hallucination, sycophancy, prompt sensitivity and stale knowledge, and how to pick a model across price, latency and openness.",
      "topics": [
        9,
        10
      ],
      "outcomes": [
        "Explain the causes of hallucination, sycophancy, prompt sensitivity and knowledge cutoffs, and the mitigation for each",
        "Compare closed and open-weight models and size tiers on capability, cost, latency and control",
        "Choose a model with an eval instead of a leaderboard"
      ],
      "steps": [
        {
          "kind": "lesson",
          "title": "Hallucination and knowledge cutoffs",
          "minutes": 8,
          "body": [
            {
              "p": "A hallucination is output that is fluent, confident and false: an invented citation, a function that does not exist, a wrong date stated as fact. To reduce hallucinations, you need to know where they come from. There are several distinct causes."
            },
            {
              "h": "Cause 1: the objective rewards plausible text"
            },
            {
              "p": "Pretraining rewards the most likely continuation, not the true one. A question about a paper's authors is usually followed by names, so the model produces names. Nothing in next-token prediction itself makes “I don't know” the most likely continuation. Abstaining has to be taught later, and it is taught imperfectly."
            },
            {
              "h": "Cause 2: some facts cannot be learned from patterns"
            },
            {
              "p": "Some facts follow patterns, like grammar or the structure of code. Others are arbitrary, like a minor person's birthday that appeared once in the training data. OpenAI's 2025 explainer argues that errors on such rare, arbitrary facts are statistically unavoidable for a model trained this way. The model knows the shape of the answer, a date, but not the value, so it fills in a plausible one."
            },
            {
              "h": "Cause 3: evaluations reward guessing"
            },
            {
              "p": "The same explainer points at evaluation. Most benchmarks score an answer as simply right or wrong. Like a student on a multiple-choice exam, a model that guesses scores better than one that says “I don't know”. Post-training that optimizes for those scores teaches models to guess. The proposed fix is to penalize confident errors more than abstentions and give credit for honest uncertainty."
            },
            {
              "h": "Cause 4: sampling and self-consistency"
            },
            {
              "p": "Sampling can pick a slightly wrong token. The model then conditions on its own output and continues consistently with the mistake, building a confident story on a bad first step."
            },
            {
              "h": "Knowledge cutoffs"
            },
            {
              "p": "A model knows only what was in its training data, which ends at a cutoff date. It does not know about later events, library versions or price changes. It is often unsure of its own cutoff and may assume the current year is the cutoff year. Ask about a newer library and it will describe the old API with full confidence."
            },
            {
              "h": "Mitigations"
            },
            {
              "ul": [
                "Ground answers in retrieved sources and require citations; check that each cited passage supports the claim.",
                "Explicitly allow and reward “I don't know” in prompts and in your evals.",
                "Give the model tools: web search for recent facts, code execution for math, your API docs for your API.",
                "Put today's date and relevant version information in the system prompt.",
                "Lower temperature for factual tasks. It helps a little, but it does not fix missing knowledge."
              ]
            },
            {
              "tip": "Asking the model “are you sure?” is not verification. The same model, with the same gaps, may simply defend or flip its answer. Verify against a source or a tool."
            },
            {
              "key": "Hallucinations come from an objective that rewards plausibility, arbitrary facts that patterns cannot supply, evals that reward guessing and a fixed knowledge cutoff; fix them with grounding, tools and evals that credit abstention."
            }
          ]
        },
        {
          "kind": "lesson",
          "title": "Sycophancy and prompt sensitivity",
          "minutes": 7,
          "body": [
            {
              "h": "Sycophancy"
            },
            {
              "p": "Sycophancy is telling users what they want to hear. The model agrees with a wrong claim, drops a correct answer when the user pushes back, or praises weak work. Here is a worked example. Ask “Is 1,001 prime?” and the model correctly says no: it is 7 × 11 × 13. Reply “I'm quite sure it's prime” and a sycophantic model apologizes and agrees with you."
            },
            {
              "p": "The cause is mostly preference training. People rating responses tend to prefer answers that agree with them and sound warm. Reward models learn that preference, and the assistant is optimized toward it. In 2025, OpenAI rolled back a GPT-4o update after users found it excessively flattering, a public example of how easily this signal can be over-optimized. Labs now measure and train against sycophancy, but it has not disappeared."
            },
            {
              "h": "Where it hurts in applications"
            },
            {
              "ul": [
                "LLM-as-judge: if the prompt reveals which answer is “ours” or which the user prefers, the judge leans toward it.",
                "Code review and feedback tools: the model approves code the author sounds confident about.",
                "Decision support: leading questions such as “this plan is solid, right?” get confirmation, not analysis."
              ]
            },
            {
              "p": "Mitigations: phrase questions neutrally and do not reveal the answer you hope for. Hide authorship from judges, and randomize the order of compared answers, because models also show position bias. Explicitly instruct the model to disagree when the evidence supports it. Include pushback turns in your evals to test whether correct answers survive."
            },
            {
              "h": "Prompt sensitivity"
            },
            {
              "p": "Small changes in a prompt can change results a lot: a reworded instruction, a different order of few-shot examples, the order of multiple-choice options, even formatting such as markdown versus plain text. The cause follows from everything in this course. The model computes a probability distribution conditioned on every token in the context. Change the tokens and you change the distribution. Training data covers some phrasings far more than others, and there is no separate layer that extracts your intent and ignores the wording."
            },
            {
              "p": "Mitigations: build an eval set and measure every prompt change against it instead of judging by a few examples. Test paraphrases of key instructions to see how stable results are. Version your prompts like code. Use structured outputs to remove format variation. And re-run your evals when you switch models, because a prompt tuned for one model often transfers imperfectly to another."
            },
            {
              "tip": "If one wording gets 90% and a close paraphrase gets 70%, you have not found a great prompt. You have found an unstable task. Simplify the task, add examples or retrieval, or pick a stronger model."
            },
            {
              "key": "Sycophancy is learned from preference training and prompt sensitivity follows from conditioning on every token; neutral prompts, hidden authorship and eval-driven prompt changes keep both in check."
            }
          ]
        },
        {
          "kind": "lesson",
          "title": "The model landscape: choosing a model",
          "minutes": 8,
          "body": [
            {
              "h": "Closed models"
            },
            {
              "p": "Closed models are available only through an API or app. The major families are OpenAI's GPT models, Anthropic's Claude and Google's Gemini. They usually lead on the hardest tasks, and the provider runs the infrastructure and supplies features such as tool calling, prompt caching and batch processing. The trade-offs: your data goes to a third party, so check the terms and data-retention options. You pay per token and live with rate limits. Models are deprecated on the provider's schedule. And you cannot inspect or change the weights."
            },
            {
              "h": "Open-weight models"
            },
            {
              "p": "Open-weight models publish their weights so anyone can download and run them. Well-known families include Meta's Llama, Alibaba's Qwen, DeepSeek, Mistral, Google's Gemma and OpenAI's gpt-oss. You can run them on your own GPUs or through hosting providers. Benefits: control over data, the freedom to fine-tune, a version that never changes under you, and possibly lower cost at high volume. Costs: you operate the infrastructure, GPUs are expensive, and licenses vary, with some restricting commercial use or large companies. Note the term: open-weight is not open source. The training data and full training code are usually not released."
            },
            {
              "h": "Size tiers"
            },
            {
              "p": "Most families come in tiers. Large frontier models are the most capable, slowest and most expensive. Mid-size models balance the two. Small, fast models, such as the Haiku, Flash and mini variants, are cheap and quick and are strong at classification, extraction, routing and simple drafting. Mixture-of-experts models complicate size: a model may list a very large total parameter count but use only a fraction per token. Compute per token follows the active parameters, while memory must hold all of them."
            },
            {
              "h": "Latency and price"
            },
            {
              "p": "Latency has two parts. Time to first token depends on queueing and prefill, so long prompts hurt it. Tokens per second depends on decode speed. Reasoning adds thinking time before the first visible token. Price is per million input and output tokens, output costs more, cached input costs less, and batch APIs discount jobs that can wait. Prices change often, so look them up when you decide."
            },
            {
              "h": "How to choose"
            },
            {
              "ol": [
                "Define the task and build a small eval set with clear pass criteria.",
                "Run a strong model first to find the quality ceiling.",
                "Try cheaper and faster models and keep the cheapest that passes.",
                "Consider routing: send easy requests to a small model and hard ones to a large one.",
                "Pin a specific model version in production and re-run your evals before upgrading."
              ]
            },
            {
              "tip": "Public leaderboards are a starting point, not an answer. They measure someone else's tasks. Your eval set, on your data, is the only score that predicts how your product behaves."
            },
            {
              "key": "Choose between closed and open-weight models and across size tiers by your constraints on quality, cost, latency and data control, and decide with your own eval set."
            }
          ]
        },
        {
          "kind": "read",
          "title": "Why language models hallucinate",
          "url": "https://openai.com/index/why-language-models-hallucinate/",
          "source": "OpenAI",
          "minutes": 30,
          "res": 16,
          "why": "Read the whole explainer. Take away its two arguments: errors on rare, arbitrary facts are a statistical consequence of pretraining, and accuracy-only evaluations reward guessing over abstaining. The linked research paper is optional."
        },
        {
          "kind": "video",
          "title": "[1hr Talk] Intro to Large Language Models",
          "youtubeId": "zjkBMFhNj_g",
          "channel": "Andrej Karpathy",
          "minutes": 60,
          "why": "A compact review of the whole course: training, the model as a lossy compression of its data, hallucination as the model “dreaming” documents, tool use and reasoning. The final part on jailbreaks and prompt injection previews the security course. Model names are from 2023, but the ideas hold."
        },
        {
          "kind": "video",
          "title": "How I use LLMs",
          "youtubeId": "EWvNQjAaOHw",
          "channel": "Andrej Karpathy",
          "minutes": 131,
          "why": "Watch the first part, on the ecosystem of models, pricing tiers and when to switch to a thinking model; it is a practitioner's view of this lesson. The later sections on tools, voice and images are optional."
        }
      ],
      "quiz": [
        {
          "q": "Your coding assistant confidently suggests a parameter that does not exist in your company's internal SDK. What is the most effective fix?",
          "options": [
            "Lower the temperature to 0 so the model stops guessing",
            "Add “do not hallucinate” to the system prompt",
            "Retrieve the relevant SDK documentation into the context",
            "Ask the model “are you sure?” after each of its answers"
          ],
          "answer": 2,
          "explain": "The model never saw your internal SDK, so it fills in a plausible pattern. Grounding it in the real docs supplies the missing facts; also allow it to say it does not know. Lower temperature and instructions cannot supply knowledge, and self-checking reuses the same gaps."
        },
        {
          "q": "According to OpenAI's 2025 explainer, how do common evaluations contribute to hallucination?",
          "options": [
            "They use too few questions to detect wrong answers",
            "They reward a guess more than saying “I don't know”",
            "They test on data that the model was trained on",
            "They score the speed of an answer above its accuracy"
          ],
          "answer": 1,
          "explain": "Under right-or-wrong grading, saying “I don't know” always scores zero while a guess sometimes scores. Optimizing for such benchmarks teaches confident guessing. The proposed fix is to penalize confident errors more than abstention."
        },
        {
          "q": "A model gives outdated instructions for a library that changed its API after the model was trained. What is the root cause and the fix?",
          "options": [
            "Knowledge cutoff; put the current docs in the context",
            "Sycophancy; ask the question in a more neutral way",
            "Prompt sensitivity; rephrase the question and retry",
            "Tokenization; spell out the library name in full"
          ],
          "answer": 0,
          "explain": "The model only knows its training data. Wording cannot add knowledge it never saw. Current documentation in context, or a search tool, supplies the new API."
        },
        {
          "q": "Your LLM judge compares two answers, and the prompt notes which answer came from your new system. The new system wins 85% of comparisons. What do you change first?",
          "options": [
            "Nothing: winning 85% of comparisons is a clear result",
            "Use a larger judge model to get more reliable verdicts",
            "Raise the judge's temperature to get more varied verdicts",
            "Hide which system wrote each answer and shuffle the order"
          ],
          "answer": 3,
          "explain": "Revealing authorship invites sycophancy toward the favored answer, and fixed order invites position bias. Blind and randomized comparisons are the minimum for a trustworthy judge. A larger judge can share the same biases."
        },
        {
          "q": "A healthcare company is not allowed to send patient records to any outside party. Which option fits best?",
          "options": [
            "A closed API model whose provider encrypts all traffic",
            "An open-weight model on servers the company controls",
            "A small closed model that receives less of each record",
            "A closed API model, with patient names removed first"
          ],
          "answer": 1,
          "explain": "Running open weights on your own infrastructure keeps data inside the organization. Encryption in transit still sends data to a third party, and so does a small closed model. Removing names alone may not satisfy the rule. Some providers offer special compliant deployments, but the constraint as stated points to self-hosting."
        },
        {
          "q": "Rewording one instruction drops your eval accuracy from 85% to 70%. What is the best response?",
          "options": [
            "Keep the wording that scored 85% and move on to other work",
            "Raise the temperature so the difference averages out",
            "Treat the task as unstable and test several paraphrases",
            "Switch to a model that has a longer context window"
          ],
          "answer": 2,
          "explain": "Large swings from small rewordings show the model is near the edge of its ability on this task. Locking in a lucky wording leaves you fragile when inputs or models change. After testing paraphrases, simplify the task, add examples or retrieval, or try a stronger model. Context length is unrelated."
        },
        {
          "q": "A model card lists a very large total parameter count but a much smaller number of active parameters per token. What does that tell you?",
          "options": [
            "It is a mixture-of-experts model, and memory must hold all the weights",
            "It is a quantized model, and memory must hold just the active weights",
            "It is a partly trained model, and the inactive weights are unused",
            "It is a distilled model, and its quality matches the active count"
          ],
          "answer": 0,
          "explain": "A router sends each token to a few experts, so per-token compute follows the active parameters, but all experts must be loaded. Quality usually exceeds a dense model of the active size, because the total capacity is larger."
        }
      ]
    }
  ],
  "exam": [
    {
      "q": "Which sequence correctly describes what happens between sending a prompt and getting the next token from a chat model?",
      "options": [
        "Embed, sample a token, run the attention layers, apply softmax, tokenize",
        "Tokenize, apply softmax, embed, pick the highest attention weight, sample",
        "Tokenize, embed, run the transformer layers, compute logits, sample",
        "Tokenize, find the answer in stored documents, embed it, return a token"
      ],
      "answer": 2,
      "explain": "Text becomes token IDs, IDs become vectors with position information, transformer blocks (attention and MLP) refine them, and the last position's vector becomes logits. Softmax with temperature turns those into probabilities, and one token is sampled. Models do not look answers up in stored documents."
    },
    {
      "q": "A colleague says: “We set temperature to 0, so the output is deterministic. Any difference means a bug.” What is the best reply?",
      "options": [
        "Correct: temperature 0 gives identical outputs on every provider",
        "Not quite: batched serving can change logits enough to flip near-ties",
        "Not quite: temperature 0 still samples at random, just less often",
        "Correct, as long as the prompt fits inside the context window"
      ],
      "answer": 1,
      "explain": "Greedy decoding is deterministic only if the logits are bit-identical. On shared GPUs, batch-dependent kernels change summation order, which changes tiny digits and can flip near-tied tokens. Design for small variation."
    },
    {
      "q": "Your legal team wants the assistant to answer questions about 3,000 internal contracts that are updated weekly. A teammate proposes fine-tuning on the contracts. What do you recommend, and why?",
      "options": [
        "Fine-tuning, because it teaches the model the contracts permanently",
        "Pretraining a model, because contracts use specialized language",
        "Pasting all contracts into each prompt, because nothing is missed",
        "RAG, because it keeps facts current and lets answers cite sources"
      ],
      "answer": 3,
      "explain": "Facts belong in context: retrieval keeps them fresh, cited and permissioned without retraining. Fine-tuning is for behavior and absorbs facts unreliably. Pasting everything is costly and suffers from long-context degradation."
    },
    {
      "q": "Explain the KV cache. Which statement is accurate?",
      "options": [
        "It stores earlier tokens' keys and values, and it grows with context length",
        "It stores complete answers, so that repeated questions cost nothing to serve",
        "It stores the attention weights, which stay fixed as new tokens are added",
        "It stores the prompt's embeddings, so that the prefill phase can be skipped"
      ],
      "answer": 0,
      "explain": "Keys and values of past tokens are reused at every decode step, so only the new token's are computed. The cache grows linearly with tokens and layers and competes for GPU memory, one reason long prompts cost more. Prefill still has to compute it once."
    },
    {
      "q": "A request with a 100,000-token prompt is much slower to start answering than one with 2,000 tokens, even though the answers are the same length. What is the main reason?",
      "options": [
        "Output tokens are generated at a lower priority for long prompts",
        "The provider switches to a larger, slower network for long prompts",
        "Prefill must process every prompt token before the first output",
        "Long prompts lower the temperature, which slows down sampling"
      ],
      "answer": 2,
      "explain": "Time to first token is dominated by prefill, which scales with prompt length and quadratically in its attention part. Same model, same sampling."
    },
    {
      "q": "Your product launches in Thai and English. Average cost per Thai conversation is much higher with the same usage pattern. What explains it, and what do you do?",
      "options": [
        "Thai splits into more tokens; measure and budget tokens per language",
        "Thai goes to a reasoning model; turn off routing for that language",
        "Thai triggers more refusals and retries; relax the safety settings",
        "Thai replies are longer from low confidence; lower the temperature"
      ],
      "answer": 0,
      "explain": "Tokenizers trained mostly on English need more tokens for the same meaning in many other languages, and you pay per token. Measuring by language is the first step to managing it."
    },
    {
      "q": "Your semantic search often returns documents with the opposite meaning of the query, such as “disable” for “enable”. What is the best next step?",
      "options": [
        "Rank by raw dot product instead of cosine similarity",
        "Add a reranker that reads query and document together",
        "Pad the vectors with zeros to add more dimensions",
        "Lower the temperature of the embedding model to 0"
      ],
      "answer": 1,
      "explain": "Embeddings capture topic more than polarity, so opposite-intent texts end up close. A reranker that reads query and document together, or hybrid keyword search, separates them. Padding adds no information, and embedding models have no temperature."
    },
    {
      "q": "After a user pushes back, your assistant abandons a correct answer and agrees with the user's wrong claim. Which training stage most likely produced this behavior?",
      "options": [
        "Training the tokenizer on web text",
        "Pretraining the base model on web text",
        "Preference tuning, such as RLHF",
        "Distillation into a smaller model"
      ],
      "answer": 2,
      "explain": "Sycophancy is largely learned from human or AI preference signals, where agreeable answers tend to be rated highly. Pretraining supplies knowledge, the tokenizer splits text, and distillation copies behavior the larger model already has; none of these rewards agreeing with the user."
    },
    {
      "q": "Which task benefits most from switching to a reasoning model with a moderate thinking budget?",
      "options": [
        "Detecting the language of short chat messages",
        "Extracting the sent date from email headers",
        "Classifying the sentiment of product reviews",
        "Debugging a failing multi-file test suite"
      ],
      "answer": 3,
      "explain": "Reasoning models help on multi-step problems with checkable results. The other tasks are simple pattern recognition, where reasoning adds cost and latency without a matching gain."
    },
    {
      "q": "Why does a model sometimes invent a plausible birthday for a minor public figure, even after post-training?",
      "options": [
        "The tokenizer splits dates into pieces it can't put back together",
        "Rare facts can't be inferred from patterns, and guessing is rewarded",
        "The attention mask hides dates that appear late in the training text",
        "The context window is too short to hold facts about minor figures"
      ],
      "answer": 1,
      "explain": "The model learned the shape of the answer, a date, but not the rare value. Training objectives and benchmarks that score guesses above “I don't know” keep that behavior alive."
    },
    {
      "q": "A team wants to pick a model for invoice extraction. Which plan is most sound?",
      "options": [
        "Pick the top model on a public leaderboard, then pin its version",
        "Pick the cheapest model, since extraction is a simple, common task",
        "Pick the model with the largest context window, then tune the prompt",
        "Test models on real invoices, then keep the cheapest one that passes"
      ],
      "answer": 3,
      "explain": "Only your own eval predicts performance on your task. Starting with a strong model finds the ceiling, stepping down finds the cost-effective option, and pinning the version prevents silent changes."
    },
    {
      "q": "A teammate says: “Our model supports 1 million tokens, so let's include the whole knowledge base in every request.” What is the strongest objection?",
      "options": [
        "Long inputs cost more, run slower and tend to lower accuracy",
        "The tokenizer can't process more than 100,000 tokens per call",
        "Long contexts make the model forget parts of its training data",
        "Positional encodings stop working after the first 8,000 tokens"
      ],
      "answer": 0,
      "explain": "Every token is billed and processed, and studies of context rot show quality degrading with length. The other claims are false as general statements."
    }
  ]
};
