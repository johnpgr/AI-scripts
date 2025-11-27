# Taelin AI Scripts

Daily-use AI-powered terminal utilities providing unified access to multiple LLM vendors (OpenAI, Anthropic, Google, xAI, OpenRouter) through simple TypeScript interfaces. Built with Bun for performance.

## Features

- **Unified AI Interface**: Single API for OpenAI, Anthropic, Google Gemini, xAI Grok, OpenRouter
- **Stateful Conversations**: Models remember context across interactions
- **Advanced Thinking**: Support for extended reasoning (OpenAI o1/o3, Claude thinking, Gemini thinking)
- **Streaming Responses**: Real-time output with dim-colored thinking traces
- **Model Shortcuts**: Single-character shortcuts (`s` = Sonnet, `g` = GPT-5.1, `i` = Gemini, etc.)
- **Shell Integration**: Execute commands directly from AI responses

## Installation

```bash
bun install -g
```

Or run directly:
```bash
bun src/ChatSH.ts s
bun src/HoleFill.ts myfile.ts
bun src/Refactor.ts myfile.ts
```

## Setup

### API Keys

Create API key files in `~/.config/`:
- `~/.config/openai.token` - OpenAI API key
- `~/.config/anthropic.token` - Anthropic API key
- `~/.config/google.token` - Google AI API key
- `~/.config/xai.token` - xAI API key
- `~/.config/openrouter.token` - OpenRouter API key

### Quick Access Scripts (Recommended)

Instead of typing long paths like `bun ~/AI-scripts/src/ChatSH.ts`, create simple executable scripts.

#### Option 1: Create Shell Wrapper Scripts

Create a `~/bin` directory and add wrapper scripts:

```bash
# Create bin directory
mkdir -p ~/bin

# Create chatsh wrapper
cat > ~/bin/chatsh << 'EOF'
#!/bin/bash
exec bun ~/AI-scripts/src/ChatSH.ts "$@"
EOF

# Create holefill wrapper
cat > ~/bin/holefill << 'EOF'
#!/bin/bash
exec bun ~/AI-scripts/src/HoleFill.ts "$@"
EOF

# Create refactor wrapper
cat > ~/bin/refactor << 'EOF'
#!/bin/bash
exec bun ~/AI-scripts/src/Refactor.ts "$@"
EOF

# Make executable
chmod +x ~/bin/chatsh ~/bin/holefill ~/bin/refactor
```

#### Option 2: Symlink Directly (if Bun is in PATH)

```bash
mkdir -p ~/bin

ln -s ~/AI-scripts/src/ChatSH.ts ~/bin/chatsh
ln -s ~/AI-scripts/src/HoleFill.ts ~/bin/holefill
ln -s ~/AI-scripts/src/Refactor.ts ~/bin/refactor

# Make sure they're executable
chmod +x ~/AI-scripts/src/*.ts
```

**Note:** This works because all scripts have `#!/usr/bin/env bun` shebangs.

#### Add to PATH

Add `~/bin` to your `$PATH` by adding this to your shell config:

**For Bash** (`~/.bashrc`):
```bash
export PATH="$HOME/bin:$PATH"
```

**For Zsh** (`~/.zshrc`):
```bash
export PATH="$HOME/bin:$PATH"
```

**For Fish** (`~/.config/fish/config.fish`):
```fish
set -gx PATH $HOME/bin $PATH
```

Then reload your shell:
```bash
source ~/.bashrc  # or ~/.zshrc
```

#### Verify Installation

```bash
which chatsh holefill refactor
# Should show: /home/username/bin/chatsh (etc.)

# Test
chatsh s
holefill myfile.ts
refactor myapp.ts g
```

#### System-wide Installation (Optional)

To make scripts available to all users:

```bash
# Copy to system bin (requires sudo)
sudo cp ~/bin/chatsh ~/bin/holefill ~/bin/refactor /usr/local/bin/

# Or create symlinks
sudo ln -s ~/AI-scripts/src/ChatSH.ts /usr/local/bin/chatsh
sudo ln -s ~/AI-scripts/src/HoleFill.ts /usr/local/bin/holefill
sudo ln -s ~/AI-scripts/src/Refactor.ts /usr/local/bin/refactor
```

#### Update Neovim Config for Simplified Paths

After adding scripts to `$PATH`, update your Neovim Lua config:

**Before:**
```lua
local cmd = string.format('bun ~/AI-scripts/src/ChatSH.ts %s', model)
```

**After:**
```lua
local cmd = string.format('chatsh %s', model)
```

**Complete updated functions:**

```lua
-- HoleFill with simplified path
function M.hole_fill()
  local filepath = vim.api.nvim_buf_get_name(0)
  if filepath == "" then
    vim.notify("Buffer has no file", vim.log.levels.ERROR)
    return
  end

  vim.cmd('write')
  local cmd = string.format('holefill "%s" "" s', filepath)

  vim.fn.jobstart(cmd, {
    on_exit = function(_, exit_code)
      if exit_code == 0 then
        vim.cmd('edit!')
        vim.notify("HoleFill completed!", vim.log.levels.INFO)
      else
        vim.notify("HoleFill failed", vim.log.levels.ERROR)
      end
    end,
  })
end

-- ChatSH with simplified path
function M.chat(model)
  model = model or "s"
  local cmd = string.format('chatsh %s', model)
  vim.cmd('split | terminal ' .. cmd)
  vim.cmd('startinsert')
end

-- Refactor with simplified path
function M.refactor_comment(model_key)
  local filepath = vim.api.nvim_buf_get_name(0)
  if filepath == "" then return end

  local models = {
    s = 's', S = 's+', g = 'g', G = 'g+',
    i = 'i', I = 'i+', o = 'o', O = 'o+',
    x = 'x', X = 'x+'
  }

  local model = models[model_key]
  if not model then return end

  vim.cmd('write')
  local cmd = string.format('refactor "%s" %s', filepath, model)

  vim.fn.jobstart(cmd, {
    on_exit = function(_, exit_code)
      if exit_code == 0 then
        vim.cmd('edit!')
        vim.notify("Refactor complete!", vim.log.levels.INFO)
      end
    end,
  })
end
```

#### Alternative: Mise Integration

If you use [mise](https://mise.jdx.dev/)

```bash
# Install locally
mise use bun@latest

# Add scripts to mise
cat >> .mise.toml << 'EOF'
[tasks]
chatsh = "bun src/ChatSH.ts"
holefill = "bun src/HoleFill.ts"
refactor = "bun src/Refactor.ts"
EOF

# Use with mise
mise run chatsh s
mise run holefill myfile.ts
mise run refactor myapp.ts g

# Or create aliases in shell
alias chatsh='mise run chatsh'
alias holefill='mise run holefill'
alias refactor='mise run refactor'
```

## Tools

### 1. ChatSH - Interactive Terminal Chat

ChatGPT-like experience in your terminal with shell execution capabilities.

**Features:**
- Interactive REPL-style conversations
- AI can suggest and execute bash commands (with confirmation)
- User can run commands with `!command` syntax
- Conversation history logged to `~/.ai/chatsh3_history/`
- Cross-platform (Linux, macOS, Windows)

**Usage:**
```bash
chatsh <model>

# Examples
chatsh s              # Claude Sonnet 4.5 (medium thinking)
chatsh g+             # GPT-5.1 (high thinking)
chatsh i              # Gemini 3 Pro (medium thinking)
chatsh x              # Grok 4 (medium thinking)
```

**Example Interaction:**
```bash
$ chatsh s
Claude Sonnet 4.5 (anthropic:claude-sonnet-4-5-20250929:medium)
> What files are in this directory?

I'll check the directory contents for you.

<RUN>
ls -la
</RUN>

Run this command? (y/n): y

[command output shown]

> Create a hello world script in TypeScript
```

**Demo Videos:**
- [Example chat](https://x.com/VictorTaelin/status/1655304645953089538)
- [Example coding](https://x.com/VictorTaelin/status/1809290888356729002)
- [Example refactor](https://x.com/VictorTaelin/status/1828893898594300220)

### 2. HoleFill - Code Completion

Fill code placeholders (`.?.`) in files using AI context awareness.

**Features:**
- Preserves indentation and code style
- Supports abbreviated file versions for large files
- Inline imports via `//./path//`, `{-./path-}`, or `#./path#` syntax
- Logs prompts/responses to `~/.ai/prompt_history/`
- Hole must be at column 0 (auto-aligned)

**Usage:**
```bash
holefill <file> [<abbreviated_file>] [<model>]

# Examples
holefill app.ts                    # Use default model (Claude)
holefill app.ts app.mini.ts s+     # Use abbreviated file + Sonnet high
holefill component.tsx "" g        # Use GPT-5.1
```

**Example:**

`app.ts`:
```typescript
function fibonacci(n: number): number {
  .?.
}
```

After running `holefill app.ts`:
```typescript
function fibonacci(n: number): number {
  if (n <= 1) return n;
  return fibonacci(n - 1) + fibonacci(n - 2);
}
```

**Inline Imports:**

`app.mini.ts`:
```typescript
//./src/types.ts//

function processUser(user: User) {
  .?.
}
```

The `//./src/types.ts//` line will be replaced with the file contents when sending to AI.

### 3. Refactor - Large-Scale Code Editing

AI-powered code refactoring with context compaction for large files.

**Features:**
- Two-phase approach: compacting (identify relevant code) + editing
- Splits files into numbered blocks for selective context
- Configurable token budget (16k default)
- Supports write/patch/delete operations
- Git integration for staging changes
- Handles multiple files simultaneously

**Usage:**
```bash
refactor <file> [<model>]

# Examples
refactor src/app.ts s              # Refactor using Claude Sonnet
refactor "src/**/*.ts" g+          # Refactor all TS files with GPT-5.1
```

**How it works:**
1. **Compacting Phase**: AI identifies blocks relevant to your task
2. **Editing Phase**: AI edits only necessary blocks
3. **Output**: Structured patch commands or full rewrites

**Interactive Prompts:**
```bash
$ refactor src/app.ts
Model: Claude Sonnet 4.5 (anthropic:claude-sonnet-4-5-20250929:medium)

Files: src/app.ts (1234 tokens)

Task: Rename function getUserData to fetchUserProfile

[Compacting phase...]
Omitted 45 irrelevant blocks

[Editing phase...]
<patch block="12">
export async function fetchUserProfile(id: string) {
</patch>

<patch block="34">
  const profile = await fetchUserProfile(userId);
</patch>

Apply changes? (y/n):
```

## GenAI Library

Core library providing unified AI interface. Can be imported and used programmatically.

### Quick Start

```typescript
import { GenAI } from 'tai_scripts';

const ai = await GenAI("s");  // Claude Sonnet

const response = await ai.ask("Explain async/await", {
  system: "You are a helpful programming tutor.",
  temperature: 0.7,
  stream: true
});

console.log(response);
```

### Model Specification

**Format:** `vendor:model_name:thinking_level`

**Examples:**
- `openai:gpt-5.1:high`
- `anthropic:claude-sonnet-4-5-20250929:medium`
- `google:gemini-3-pro-preview:low`
- `xai:grok-4-0709:auto`
- `openrouter:meta-llama/llama-3.3-70b-instruct:none`

**Thinking Levels:**
- `none` - No extended thinking
- `low` - Minimal reasoning effort
- `medium` - Balanced thinking (default)
- `high` - Maximum reasoning depth
- `auto` - Model decides

### Shortcuts

Single-character shortcuts for common models:

| Shortcut | Model | Thinking |
|----------|-------|----------|
| `g-` | GPT-5.1 | low |
| `g` | GPT-5.1 | medium |
| `g+` | GPT-5.1 | high |
| `s-` | Claude Sonnet 4.5 | low |
| `s` | Claude Sonnet 4.5 | medium |
| `s+` | Claude Sonnet 4.5 | high |
| `o` | Claude Opus 4.1 | medium |
| `i` | Gemini 3 Pro | medium |
| `x` | Grok 4 | medium |

Pattern: Base character selects model, `-` suffix = low, no suffix = medium, `+` suffix = high.

### API Reference

#### `GenAI(modelSpec: string): Promise<ChatInstance>`

Creates chat instance for specified model.

**Returns:** Promise resolving to ChatInstance with `ask()` method.

#### `ChatInstance.ask(message: string | null, options: AskOptions)`

Send message or retrieve history.

**Parameters:**
- `message` - Message to send, or `null` to get conversation history
- `options` - Configuration object

**Options:**
```typescript
interface AskOptions {
  system?: string;                    // System prompt
  temperature?: number;                // 0.0-2.0, controls randomness
  max_tokens?: number;                 // Max output tokens
  max_completion_tokens?: number;      // For Responses API
  stream?: boolean;                    // Enable streaming (default: true)
  system_cacheable?: boolean;          // Cache system prompt (Anthropic)
  vendorConfig?: VendorConfig;         // Override thinking configs
}
```

**Returns:**
- String if `message` provided
- `{ messages: Array }` if `message` is `null`

#### `tokenCount(text: string): number`

Estimate token count using GPT-4o tokenizer (approximation).

#### `resolveModelSpec(spec: string): ResolvedModelSpec`

Parse model specification into vendor/model/thinking components.

### Programmatic Usage Examples

**Stateful Conversation:**
```typescript
const ai = await GenAI("g");

await ai.ask("My name is Alice", { stream: false });
await ai.ask("What's my name?", { stream: false });
// Response: "Your name is Alice"
```

**System Prompts:**
```typescript
const ai = await GenAI("s");

const code = await ai.ask("Write a binary search function", {
  system: "You are an expert algorithm designer. Provide only code.",
  temperature: 0.2,
  stream: false
});
```

**Multiple Models:**
```typescript
const sonnet = await GenAI("s");
const gpt = await GenAI("g");

const idea1 = await sonnet.ask("Design a REST API", { stream: false });
const idea2 = await gpt.ask("Design a REST API", { stream: false });
```

**Advanced Thinking:**
```typescript
const deepThink = await GenAI("anthropic:claude-opus-4-1-20250805:high");

const solution = await deepThink.ask(
  "Prove that there are infinitely many primes",
  { stream: true }
);
// Streams extended thinking process, then final answer
```

## Neovim Integration (0.10+)

Integrate AI tools directly into your Neovim workflow.

### Installation

Add to your Neovim config (Lua):

**`~/.config/nvim/lua/ai-scripts.lua`:**
```lua
local M = {}

-- HoleFill: Complete code at cursor placeholder
function M.hole_fill()
  local buf = vim.api.nvim_get_current_buf()
  local filepath = vim.api.nvim_buf_get_name(buf)

  if filepath == "" then
    vim.notify("Buffer has no file", vim.log.levels.ERROR)
    return
  end

  -- Save current buffer
  vim.cmd('write')

  -- Run holefill (assumes 'holefill' is in $PATH - see Setup section)
  local cmd = string.format('holefill "%s" "" s', filepath)

  vim.notify("Running HoleFill...", vim.log.levels.INFO)

  vim.fn.jobstart(cmd, {
    on_exit = function(_, exit_code)
      if exit_code == 0 then
        -- Reload buffer
        vim.cmd('edit!')
        vim.notify("HoleFill completed!", vim.log.levels.INFO)
      else
        vim.notify("HoleFill failed", vim.log.levels.ERROR)
      end
    end,
    stdout_buffered = true,
    stderr_buffered = true,
  })
end

-- ChatSH: Open terminal with AI chat
function M.chat(model)
  model = model or "s"
  local cmd = string.format('chatsh %s', model)

  -- Open in split
  vim.cmd('split | terminal ' .. cmd)
  vim.cmd('startinsert')
end

-- Refactor: AI-powered refactoring
function M.refactor()
  local filepath = vim.api.nvim_buf_get_name(0)

  if filepath == "" then
    vim.notify("Buffer has no file", vim.log.levels.ERROR)
    return
  end

  vim.cmd('write')

  local cmd = string.format('refactor "%s" s', filepath)

  -- Open in split terminal
  vim.cmd('split | terminal ' .. cmd)
  vim.cmd('startinsert')
end

-- Visual selection to AI (send selected code to ChatSH)
function M.ask_about_selection(model)
  model = model or "s"

  -- Get visual selection
  local start_pos = vim.fn.getpos("'<")
  local end_pos = vim.fn.getpos("'>")
  local lines = vim.fn.getline(start_pos[2], end_pos[2])

  if #lines == 0 then
    vim.notify("No selection", vim.log.levels.WARN)
    return
  end

  -- Create temp file with selection
  local tmp = vim.fn.tempname()
  vim.fn.writefile(lines, tmp)

  -- Open chat and paste selection
  local cmd = string.format('chatsh %s', model)
  vim.cmd('split | terminal ' .. cmd)

  -- Auto-send "Explain this code: " + paste
  vim.defer_fn(function()
    local content = table.concat(lines, "\n")
    local prompt = string.format('Explain this code:\n```\n%s\n```', content)
    vim.api.nvim_feedkeys(prompt, 'n', false)
  end, 100)

  vim.cmd('startinsert')
end

return M
```

**Note:** These examples assume you've added the scripts to `$PATH` as described in the [Quick Access Scripts](#quick-access-scripts-recommended) section. If not, use full paths like `bun ~/AI-scripts/src/ChatSH.ts` instead.

**`~/.config/nvim/init.lua`** (or `init.vim` converted):
```lua
-- Load AI scripts module
local ai = require('ai-scripts')

-- Key mappings
vim.keymap.set('n', '<leader>af', ai.hole_fill, { desc = 'AI: Fill hole' })
vim.keymap.set('n', '<leader>ac', function() ai.chat('s') end, { desc = 'AI: Chat (Sonnet)' })
vim.keymap.set('n', '<leader>ag', function() ai.chat('g') end, { desc = 'AI: Chat (GPT)' })
vim.keymap.set('n', '<leader>ar', ai.refactor, { desc = 'AI: Refactor file' })
vim.keymap.set('v', '<leader>ae', function() ai.ask_about_selection('s') end, { desc = 'AI: Explain selection' })

-- Model-specific chats
vim.keymap.set('n', '<leader>acs', function() ai.chat('s+') end, { desc = 'AI: Chat Sonnet+' })
vim.keymap.set('n', '<leader>acg', function() ai.chat('g+') end, { desc = 'AI: Chat GPT+' })
vim.keymap.set('n', '<leader>aci', function() ai.chat('i') end, { desc = 'AI: Chat Gemini' })
```

### Usage in Neovim

**Code Completion:**
1. Type `.?.` where you want AI to complete code
2. Press `<leader>af`
3. Buffer reloads with completed code

**Chat:**
- `<leader>ac` - Open Claude Sonnet chat
- `<leader>ag` - Open GPT-5.1 chat
- `<leader>aci` - Open Gemini chat

**Refactoring:**
1. Open file to refactor
2. Press `<leader>ar`
3. Enter task description in terminal
4. Review and apply changes

**Explain Code:**
1. Visually select code
2. Press `<leader>ae`
3. AI explains selection in chat

### Comment-Based Refactoring Workflow

The fastest way to refactor code: write instructions as comments, press a key, done.

**How it works:**

1. Write refactoring task as comments at the end of your file
2. Mark file dependencies with import markers
3. Press `<Space>` + model key (g/i/s/etc.)
4. AI collects context, omits irrelevant code, applies changes automatically

**No interactive loops, no waiting for agents - just quick request/response.**

#### File Comment Syntax

**Task instructions** (end of file):
```typescript
// move parse_xyz functions to separate files
// add error handling
// make all functions async
```

Supported comment prefixes: `//`, `--`, `#`

**Import markers** (anywhere in file):
```typescript
//[./utils/database.ts]
//[./types.ts]
//[./config.ts]

export function processUser(id: string) {
  // implementation
}

// refactor to use dependency injection
// split into smaller functions
```

**Import marker formats:**
- `//[./path]` - JavaScript/TypeScript style
- `--[./path]` - Haskell style
- `#[./path]` - Shell/Python style
- `#include "path"` - C/C++ style (native support)

All imported files are recursively collected into context.

#### Lua Integration

Add to `~/.config/nvim/lua/ai-scripts.lua`:

```lua
local M = {}

-- ... (existing functions: hole_fill, chat, etc.) ...

-- Comment-based refactoring with instant model selection
function M.refactor_comment(model_key)
  local filepath = vim.api.nvim_buf_get_name(0)

  if filepath == "" then
    vim.notify("Buffer has no file", vim.log.levels.ERROR)
    return
  end

  -- Model shortcuts mapping
  local models = {
    -- Sonnet variants
    s = 's',      -- Claude Sonnet (medium thinking)
    S = 's+',     -- Claude Sonnet (high thinking)

    -- GPT variants
    g = 'g',      -- GPT-5.1 (medium)
    G = 'g+',     -- GPT-5.1 (high)

    -- Gemini variants
    i = 'i',      -- Gemini 3 Pro (medium)
    I = 'i+',     -- Gemini 3 Pro (high)

    -- Opus variants
    o = 'o',      -- Claude Opus (medium)
    O = 'o+',     -- Claude Opus (high)

    -- Grok variants
    x = 'x',      -- Grok 4 (medium)
    X = 'x+',     -- Grok 4 (high)
  }

  local model = models[model_key]

  if not model then
    vim.notify("Unknown model key: " .. model_key, vim.log.levels.ERROR)
    return
  end

  -- Save current buffer
  vim.cmd('write')

  -- Run refactor script (assumes 'refactor' is in $PATH)
  local cmd = string.format('refactor "%s" %s', filepath, model)

  vim.notify(string.format("Refactoring with %s...", model), vim.log.levels.INFO)

  vim.fn.jobstart(cmd, {
    on_exit = function(_, exit_code)
      if exit_code == 0 then
        -- Reload buffer with changes
        vim.cmd('edit!')
        vim.notify("Refactor complete!", vim.log.levels.INFO)
      else
        vim.notify("Refactor failed (exit code: " .. exit_code .. ")", vim.log.levels.ERROR)
      end
    end,
    on_stdout = function(_, data)
      -- Print progress to command line
      if data then
        for _, line in ipairs(data) do
          if line ~= "" then
            print(line)
          end
        end
      end
    end,
    stdout_buffered = false,
    stderr_buffered = true,
  })
end

return M
```

#### Keybindings

Add to `~/.config/nvim/init.lua`:

```lua
local ai = require('ai-scripts')

-- Space + key for instant refactoring
-- Lowercase = medium thinking, Uppercase = high thinking

-- Claude Sonnet (recommended for most tasks)
vim.keymap.set('n', '<Space>s', function() ai.refactor_comment('s') end,
  { desc = 'AI Refactor: Sonnet' })
vim.keymap.set('n', '<Space>S', function() ai.refactor_comment('S') end,
  { desc = 'AI Refactor: Sonnet (high)' })

-- GPT-5.1
vim.keymap.set('n', '<Space>g', function() ai.refactor_comment('g') end,
  { desc = 'AI Refactor: GPT' })
vim.keymap.set('n', '<Space>G', function() ai.refactor_comment('G') end,
  { desc = 'AI Refactor: GPT (high)' })

-- Gemini 3 Pro (fast, great for this workflow)
vim.keymap.set('n', '<Space>i', function() ai.refactor_comment('i') end,
  { desc = 'AI Refactor: Gemini' })
vim.keymap.set('n', '<Space>I', function() ai.refactor_comment('I') end,
  { desc = 'AI Refactor: Gemini (high)' })

-- Claude Opus (slower, more powerful)
vim.keymap.set('n', '<Space>o', function() ai.refactor_comment('o') end,
  { desc = 'AI Refactor: Opus' })
vim.keymap.set('n', '<Space>O', function() ai.refactor_comment('O') end,
  { desc = 'AI Refactor: Opus (high)' })

-- Grok 4
vim.keymap.set('n', '<Space>x', function() ai.refactor_comment('x') end,
  { desc = 'AI Refactor: Grok' })
vim.keymap.set('n', '<Space>X', function() ai.refactor_comment('X') end,
  { desc = 'AI Refactor: Grok (high)' })
```

#### Complete Example

**Before** (`src/api/users.ts`):

```typescript
//[./database.ts]
//[./types.ts]
//[./auth.ts]

export async function getUserById(id: string) {
  const user = await db.query('SELECT * FROM users WHERE id = ?', [id]);
  if (!user) {
    throw new Error('User not found');
  }
  return user;
}

export async function updateUser(id: string, data: any) {
  const user = await getUserById(id);
  await db.query('UPDATE users SET ? WHERE id = ?', [data, id]);
  return { ...user, ...data };
}

export async function deleteUser(id: string) {
  await db.query('DELETE FROM users WHERE id = ?', [id]);
}

// add proper TypeScript types for all parameters and return values
// add validation using zod
// add error handling with custom error classes
// extract database queries to a UserRepository class
```

**Action:**
1. Cursor is anywhere in the file
2. Press `<Space>s` (Sonnet medium)

**What happens:**
```
Refactoring with s...
model: anthropic:claude-sonnet-4-5-20250929:medium
count: 234 + 456 = 690 tokens

**Calling compaction model...**
[skipped: no compaction needed under 32k]

**Calling coding model...**
[AI generates patches]

Refactor complete!
```

**After** (auto-applied changes):

```typescript
//[./database.ts]
//[./types.ts]
//[./auth.ts]
//[./validation.ts]

import { z } from 'zod';

export class UserNotFoundError extends Error {
  constructor(id: string) {
    super(`User not found: ${id}`);
    this.name = 'UserNotFoundError';
  }
}

export class UserValidationError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'UserValidationError';
  }
}

const userUpdateSchema = z.object({
  name: z.string().optional(),
  email: z.string().email().optional(),
  age: z.number().min(0).optional(),
});

type UserUpdateData = z.infer<typeof userUpdateSchema>;

class UserRepository {
  async findById(id: string): Promise<User | null> {
    return await db.query('SELECT * FROM users WHERE id = ?', [id]);
  }

  async update(id: string, data: UserUpdateData): Promise<void> {
    await db.query('UPDATE users SET ? WHERE id = ?', [data, id]);
  }

  async delete(id: string): Promise<void> {
    await db.query('DELETE FROM users WHERE id = ?', [id]);
  }
}

const userRepo = new UserRepository();

export async function getUserById(id: string): Promise<User> {
  const user = await userRepo.findById(id);
  if (!user) {
    throw new UserNotFoundError(id);
  }
  return user;
}

export async function updateUser(
  id: string,
  data: unknown
): Promise<User> {
  const validated = userUpdateSchema.parse(data);
  const user = await getUserById(id);
  await userRepo.update(id, validated);
  return { ...user, ...validated };
}

export async function deleteUser(id: string): Promise<void> {
  await userRepo.delete(id);
}
```

File automatically reloads with all changes applied!

#### Advanced Usage

**Multi-file refactoring:**

`src/parser.ts`:
```typescript
//[./tokenizer.ts]
//[./ast.ts]

export function parse(code: string) {
  const tokens = tokenize(code);
  return buildAST(tokens);
}

// split this into parseTokens and parseAST in separate files
// add comprehensive error messages with line numbers
```

Press `<Space>S` (Sonnet high) → generates new files:
- `src/parseTokens.ts`
- `src/parseAST.ts`
- Updates `src/parser.ts` to import them

**Language-specific imports:**

Add patterns to `src/Refactor.ts` line 198:

```typescript
const IMPORT_PATTERNS = [
  // Existing patterns
  /^#\[(\.\/[^\]]+)\]$/,
  /^--\[(\.\/[^\]]+)\]$/,
  /^\/\/\[(\.\/[^\]]+)\]$/,

  // Add your language:
  /^import.*from ['"](\.[^'"]+)['"]/,  // TS/JS
  /^from (\.[^\s]+) import/,           // Python
  /^require\(['"](\.[^'"]+)['"]\)/,    // Node
  /^use (\.[^;]+);/,                   // Rust
];
```

Or use comment markers (work everywhere):

```python
# //[./utils.py]
# //[./types.py]

def process_data(data):
    pass

# refactor to use type hints
# add docstrings
# split into smaller functions
```

#### Why This Workflow is 10x Faster

Compared to CLI agents (Claude Code, Cursor, etc.):

| Aspect | Comment-Based | CLI Agents |
|--------|---------------|------------|
| **Setup** | Write comment, press key | Open agent, describe task, wait |
| **Context** | Auto-gathers imports | Manual selection or full codebase |
| **Time** | 10-30 seconds | 1-30 minutes |
| **Interruption** | None (background) | Blocks workflow |
| **Precision** | Focused on task | May drift or over-engineer |

**Use cases:**
- ✅ Focused refactoring ("split this function")
- ✅ Code quality improvements ("add error handling")
- ✅ Type additions ("add TypeScript types")
- ✅ File reorganization ("move to separate modules")
- ❌ Large architectural changes (use CLI agents)
- ❌ Multi-step explorations (use CLI agents)

**Best practices:**
1. Write clear, specific comments
2. Mark all relevant dependencies
3. Use high thinking (`S`, `G`, `I`) for complex tasks
4. Use medium thinking (`s`, `g`, `i`) for simple refactors
5. Start from the topmost file in dependency tree

### Advanced Neovim Integration

**Auto-complete on placeholder:**
```lua
-- Auto-trigger holefill when typing `.?.`
vim.api.nvim_create_autocmd('TextChangedI', {
  pattern = '*',
  callback = function()
    local line = vim.api.nvim_get_current_line()
    if line:match('%.%?%.$') then
      vim.defer_fn(function()
        require('ai-scripts').hole_fill()
      end, 500)
    end
  end
})
```

**Floating terminal for chat:**
```lua
function M.chat_float(model)
  model = model or "s"
  local buf = vim.api.nvim_create_buf(false, true)

  local width = math.floor(vim.o.columns * 0.8)
  local height = math.floor(vim.o.lines * 0.8)

  local win = vim.api.nvim_open_win(buf, true, {
    relative = 'editor',
    width = width,
    height = height,
    col = math.floor((vim.o.columns - width) / 2),
    row = math.floor((vim.o.lines - height) / 2),
    style = 'minimal',
    border = 'rounded',
  })

  local cmd = string.format('chatsh %s', model)
  vim.fn.termopen(cmd)
  vim.cmd('startinsert')
end
```

**Visual indicator during refactoring:**
```lua
function M.refactor_comment_with_indicator(model_key)
  local filepath = vim.api.nvim_buf_get_name(0)
  if filepath == "" then
    vim.notify("Buffer has no file", vim.log.levels.ERROR)
    return
  end

  local models = { s = 's', S = 's+', g = 'g', G = 'g+', i = 'i', I = 'i+' }
  local model = models[model_key]
  if not model then return end

  vim.cmd('write')

  -- Add sign to show refactoring in progress
  vim.fn.sign_define('Refactoring', { text = '⟳', texthl = 'DiagnosticInfo' })
  vim.fn.sign_place(0, 'refactor', 'Refactoring', vim.fn.bufnr(), { lnum = 1 })

  local cmd = string.format('refactor "%s" %s', filepath, model)

  vim.fn.jobstart(cmd, {
    on_exit = function(_, exit_code)
      vim.fn.sign_unplace('refactor')
      if exit_code == 0 then
        vim.cmd('edit!')
        vim.notify("✓ Refactored", vim.log.levels.INFO)
      else
        vim.notify("✗ Failed", vim.log.levels.ERROR)
      end
    end,
  })
end
```

## Configuration

All tools log interactions to `~/.ai/`:
- `chatsh3_history/` - ChatSH conversations
- `prompt_history/` - HoleFill prompts and responses

To disable logging, edit the source files (feature flag coming soon).

## Development

**Requirements:**
- Bun 1.0+
- TypeScript 5.8+
- API keys for desired vendors

**Build:**
```bash
bun install
bun run build
```

**Type-check:**
```bash
bun run typecheck
```

**Project Structure:**
```
src/
├── ChatSH.ts          # Interactive terminal chat
├── HoleFill.ts        # Code completion tool
├── Refactor.ts        # Large-scale editing
├── GenAI.ts           # Core AI interface
└── vendors/           # Vendor-specific adapters
    ├── Anthropic.ts
    ├── Google.ts
    ├── OpenAI.ts
    └── xai.ts
```

## Notes

- Built with Bun for performance, but uses Node-compatible APIs
- "Gambiarra" (workaround-heavy) codebase - pragmatic over perfect
- Streaming shows thinking traces in dim gray before answers
- Token counting uses GPT-4o tokenizer (approximation)
- Prompt caching supported (Anthropic only)

## License

MIT - See LICENSE file

## Links

- [Author's X/Twitter](https://x.com/VictorTaelin)
- [Example vimrc integration](https://github.com/VictorTaelin/OSX/blob/master/vimrc)
- [GitHub Issues](https://github.com/victortaelin/ai-scripts/issues)
