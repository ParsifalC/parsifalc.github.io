# APIs Are the Truest Mirror of AI Capability

<a class="overview" href="./ai-api/timeline.webp"><img src="./ai-api/timeline.webp" alt="" width="1536" height="1024"><span>LLM API Evolution Panorama (CN Infographic) <small>2020 – 2025</small></span></a>

## Preface

> **Over the past five years, the real shift in large language models hasn't just been parameter count or benchmark scores—it's been a fundamental change in their role inside software systems. They have evolved from a pure text-generation function into a runtime capable of understanding context, calling external tools, and executing complex tasks. And the API is the clearest, truest mirror of that evolution.**

<img src="./ai-api/evolution.webp" alt="Evolution from a single prompt string to a tool-calling execution graph" width="1024" height="559" loading="lazy">

Line up the last five years of AI APIs side by side, and a striking pattern jumps out.

In 2020, the GPT-3 API was bare-bones—just a handful of parameters:

```json
{
  "prompt": "...",
  "temperature": 0.7
}
```

Today, whether you look at OpenAI's Responses API, Claude's Messages API, or the Gemini API, a single request payload is packed with structured primitives: `messages`, `tools`, `reasoning`, `modalities`, `response_format`, `computer`, `search`, `memory`...

At first glance, the API seems to have grown bloated. Many developers complain that **AI APIs are getting heavier and heavier.**

Viewed through a software engineering lens, however, none of that complexity is accidental: **major API changes almost always mark an expansion in model capability—or a shift in how those capabilities are engineered into real systems.**

Instead of squinting at half-point fluctuations on model leaderboards, tracing the evolution of the API gives a far clearer picture of how AI has transformed over the past five years.

> **This essay traces API evolution from a developer's perspective rather than the history of model architectures or training techniques. Some implementation details are intentionally simplified to keep the main arc clear.**

---

## Stage 1: Completion API — AI as a Pure Text Generator

<img src="./ai-api/completion.webp" alt="Completion API continuing text from a single concatenated prompt string" width="1024" height="572" loading="lazy">

**Sample Payload:**
```json
{
  "prompt": "The following is a conversation with an AI assistant. The assistant is helpful, creative, clever, and very friendly.\n\nHuman: Hello, who are you?\nAI: I am an AI created by OpenAI. How can I help you today?\nHuman: I'd like to cancel my subscription.\nAI:"
}
```

**Architecture:**
```mermaid
graph LR
    User_Input["String (Prompt)"] --> LLM[Model]
    LLM --> Output["String (Completion)"]
```

At its core, this generation of models did one thing: **next-token prediction**.

Its API signature was correspondingly pure: `String -> String`.

Models at this stage had no built-in sense of speakers or conversation structure. They didn't know who was the system, who was the user, or what constituted "history." Because roles weren't modeled explicitly during training, every bit of structure had to be stitched together by developers inside one flat text prompt.

Out of that constraint grew an entire craft—Prompt Engineering.

<img src="./ai-api/prompt.webp" alt="Prompts growing longer to pack roles, rules, examples, and history into a single text block" width="1024" height="572" loading="lazy">

In fact, many of the elaborate system prompts we still write today are direct descendants of that string-concatenation era. **That first API mirrored the raw, foundational capability of its generation.**

---

## Stage 2: Chat API — Models Learn Conversation and Roles

<img src="./ai-api/chat.webp" alt="Chat API replacing flat string prompts with a structured messages array" width="1024" height="572" loading="lazy">

**Sample Payload:**
```json
{
  "messages": [
    {"role": "system", "content": "You are a helpful assistant."},
    {"role": "user", "content": "Hello!"}
  ]
}
```

**Architecture:**
```mermaid
graph LR
    System_Message["System (Instruction)"] --> Messages_Array
    User_Message["User (Input)"] --> Messages_Array
    Messages_Array --> LLM[Model]
    LLM --> Output["Assistant (Response)"]
```

The real limitation of the Completion API wasn't that models couldn't hold a conversation—it was that **all context had to be serialized into a single untyped string**.

The breakthrough of the Chat API wasn't renaming `prompt` to `messages`. It was promoting semantics that used to live implicitly in plain text—system instructions, user input, prior turns—into an explicitly typed data structure.

For developers, prompts moved from free-form prose to a schema-backed message sequence. For models, both training and inference could now rely on explicit structural boundaries.

### API Changes Don't Always Mean Model Architecture Changed

It helps to separate three distinct layers:

* Model architecture (Transformers, etc.)
* Training paradigm (Instruction Tuning, RLHF, etc.)
* API protocol design (Messages, Tools, etc.)

Many major API transitions aren't caused by changes inside the Transformer itself—they emerge from training methods and interface engineering evolving together.

That's why this essay focuses on **the capability boundary developers experience**, not internal model implementation.

---

## Stage 3: Tool Calling — Models Gain the Ability to Act

<img src="./ai-api/tool-calling.webp" alt="Tool calling feedback loop of reasoning, acting, and observing" width="1024" height="572" loading="lazy">

**Sample Payload:**
```json
{
  "messages": [{"role": "user", "content": "What's the weather like in Boston?"}],
  "tools": [{
    "type": "function",
    "function": {
      "name": "get_current_weather",
      "description": "Get the current weather in a given location"
    }
  }],
  "tool_choice": "auto"
}
// Response:
{
  "tool_calls": [{
    "id": "call_abc123",
    "type": "function",
    "function": { "name": "get_current_weather", "arguments": "{\"location\": \"Boston, MA\"}" }
  }]
}
```

**Architecture:**
```mermaid
graph LR
    User["User Input"] --> LLM[Model]
    Tools_Schema["Tool Definitions"] --> LLM
    LLM -->|Text Response| Output["Text Generation"]
    LLM -->|Tool Call| Action["Action (Call API)"]
    Action --> LLM
```

The real leap in Tool Calling wasn't that "an LLM can check a weather API."

It was that, for the first time, the API separated **answering** from **acting**.

With the Completion API, a model's only output was text. With Tool Calling, the model gained a structured intermediate output: *"execute this action on my behalf and bring back what you observe."*

From a systems perspective, that is the moment models stepped into **control flow**, not just **data generation**. Intelligence shifted from passive responder to active executor.

---

## Stage 4: Multimodal — Unified World Representation

<img src="./ai-api/tokens.webp" alt="Text, images, audio, video, PDF, and code mapped into a unified token representation" width="1024" height="572" loading="lazy">

**Sample Payload:**
```json
{
  "messages": [
    {
      "role": "user",
      "content": [
        {"type": "text", "text": "What’s in this image?"},
        {
          "type": "image_url",
          "image_url": { "url": "https://upload.wikimedia.org/..." }
        }
      ]
    }
  ]
}
```

**Architecture:**
```mermaid
graph LR
    Text["Text Tokens"] --> Fusion[Multimodal Representation]
    Image["Image Tokens"] --> Fusion
    Audio["Audio Tokens"] --> Fusion
    Fusion --> LLM[Model]
    LLM --> Output["Text / Audio / Image"]
```

Inputs used to be plain `Text`. Then they became a `Content[]` array carrying `Text`, `Image`, `Audio`, `Video`, and `PDF`.

Why did the API evolve this way? Because to frontier models, images and audio are no longer special-case inputs requiring separate OCR or ASR pipelines—just like text, they are all tokens.

Adding `modalities` to the API reflects something deeper: **models are converging on a unified representation of information.** The milestone isn't simply "image support"—it's unifying the world underneath one representation.

---

## Stage 5: Agent Runtime — APIs Begin Describing Execution and Environment

<img src="./ai-api/runtime.webp" alt="Agent Runtime orchestrating planning, tools, environment, memory, and reflection" width="1024" height="572" loading="lazy">

**Sample Response:**
```json
{
  "output": [
    {
      "type": "message",
      "role": "assistant",
      "content": "Let me search the web for that."
    },
    {
      "type": "tool_call",
      "name": "web_search",
      "arguments": "{\"query\": \"latest AI news\"}"
    }
  ]
}
```

**Architecture:**
```mermaid
graph LR
    Goal["Task / Goal"] --> Runtime[Agent Runtime]
    Environment["Files / Terminal / DB"] <--> Runtime
    Tools["External APIs"] <--> Runtime
    Runtime --> Result["Final Output"]
```

This is the biggest software paradigm shift unfolding right now.

Across the previous stages, no matter how the schema evolved, an API call still returned an **Answer**.
Today—look at OpenAI's Responses API or modern realtime streaming APIs—the payload streams `Tool Call`, `Reasoning`, `Events`, `State`, and `Output`.

The API no longer returns only an answer; it **emits an entire workflow**.

Why do so many developers feel modern Agent SDKs are getting sprawling and complex? It's not merely SDK bloat—**models are absorbing more and more software responsibilities. They behave less like a function and more like a runtime.**

This also explains the rapid rise of **MCP (Model Context Protocol)**. As models depend increasingly on external tools, the industry is converging on standard tool interfaces. MCP is currently the most influential attempt, though neither the only one nor necessarily the final form. Once a model acts as a runtime, it needs not only tools, but a clean protocol to mount and perceive local environments—files, databases, terminals. The API has to describe execution state and context because the model is taking over control flow that used to live in code.

---

## A Software Engineering Perspective

Trace those five years along a single timeline and the trajectory becomes unmistakable:

| Timeline | Milestone |
| -------- | --------- |
| 2020 | Completion API |
| 2023.03 | Chat Completions |
| 2023.06 | Function Calling |
| 2023.09 | Multimodal unified input (`Content[]`) matures |
| 2025+ | Responses API, Agent Runtime, and Computer Use converge |

With every API generation, the model steps closer to behaving like a full program.

* **Before**: Traditional code owned control flow; the model only generated text.
* **Today**: The model owns control flow; traditional code shrinks toward executing atomic actions.

<img src="./ai-api/responsibility.webp" alt="Migration of context, state, routing, planning, and parsing from traditional code to the LLM runtime" width="1024" height="572" loading="lazy">

For five years, AI APIs have quietly been doing one thing: **migrating responsibilities that once belonged to traditional code into the model itself.** Put side by side:

| Traditional Software Responsibility | Modern LLM Runtime Responsibility |
| :--- | :--- |
| Manual string prompt assembly | Context window & state management |
| Conversation history bookkeeping | Structured `Messages[]` sequences |
| Business branching (`if / else`) | Dynamic routing via `tool_choice` |
| Hand-rolled RPC wrappers | Native Function Calling |
| Complex workflow orchestration | Agent Planning & Reasoning |
| Regex extraction / JSON parsing | Structured Outputs |
| Separate media parsing pipelines | Unified Multimodal Understanding |

That is the true through-line of AI API design. As models take over brittle control flow, developers are freed from endless `if / else` scaffolding to focus on specifying **goals** and supplying **context**—letting the model runtime drive execution.

---

## What Comes Next? Predicting the Next Evolution of AI APIs

Because API design always lags just slightly behind frontier capability, today's friction points already hint at tomorrow's primitives.

<img src="./ai-api/future.webp" alt="Progression from generating text and dialogue to using tools and acting on the world" width="1024" height="572" loading="lazy">

Over the next three years, I expect the defining shift to be from **Imperative** to **Declarative** APIs.

The core payload will move away from low-level `messages` toward high-level task declarations:
```yaml
Task: "Refactor this legacy module"
Goal: "Improve throughput and add unit tests"
Capability: [Code_Execution, Web_Search]
Memory: [Project_History]
Environment: [Local_Workspace]
```

The primary entry point may no longer be `chat()` with a hand-managed transcript, but a higher-level `execute(task)`.

Because the job of a large model has already moved from **answering questions** to **getting work done**.
