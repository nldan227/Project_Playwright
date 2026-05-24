#!/usr/bin/env node

const { spawn } = require("node:child_process");
const fs = require("node:fs/promises");

const path = require("node:path");

const { Server } = require("@modelcontextprotocol/sdk/server/index.js");

const {
  StdioServerTransport,
} = require("@modelcontextprotocol/sdk/server/stdio.js");

const {
  ListToolsRequestSchema,
  CallToolRequestSchema,
} = require("@modelcontextprotocol/sdk/types.js");

const PROJECT_ROOT = path.resolve(__dirname, "..");

function runCommand(args) {
  return new Promise((resolve) => {
    const child = spawn("npx", ["playwright", ...args], {
      cwd: PROJECT_ROOT,
      shell: process.platform === "win32",
    });

    let stdout = "";
    let stderr = "";

    child.stdout.on("data", (chunk) => {
      stdout += chunk.toString();
    });

    child.stderr.on("data", (chunk) => {
      stderr += chunk.toString();
    });

    child.on("close", (code) => {
      resolve({
        code,
        stdout,
        stderr,
      });
    });
  });
}

const server = new Server(
  {
    name: "playwright-mcp",
    version: "1.0.0",
  },
  {
    capabilities: {
      tools: {},
    },
  }
);

function resolveSafePath(relPath) {
    const abs = path.resolve(PROJECT_ROOT, relPath);
    if (!abs.startsWith(PROJECT_ROOT + path.sep))
    throw new Error("Path outside project root: " + relPath);
    return abs;
}
server.setRequestHandler(ListToolsRequestSchema, async () => ({
  tools: [
    {
      name: "playwright_list_files",
      description: [
        "List project files and folders.",
        "Use this to understand framework structure before generating automation."
      ].join(" "),
      inputSchema: {
        type: "object",
        properties: {
          path: {
            type: "string",
            description: "Optional relative path from project root"
          }
        }
      }
    },
    {
      name: "playwright_update_file",
      description: [
        "Update an existing file intelligently.",
        "Use this to append methods, add locators, or patch Page Object Model classes without overwriting the entire file."
      ].join(" "),
      inputSchema: {
        type: "object",
        required: ["path", "content"],
        properties: {
          path: {
            type: "string",
            description: "Relative file path from project root"
          },
          content: {
            type: "string",
            description: "Content to append into the file"
          }
        }
      }
    },
    {
      name: "playwright_list_tests",
      description: "List all Playwright tests",
      inputSchema: {
        type: "object",
        properties: {},
      },
    },
    {
      name: "playwright_run_tests",
      description: "Run Playwright tests",
      inputSchema: {
        type: "object",
        properties: {
          grep: {
            type: "string",
          },
          project: {
            type: "string",
          },
        },
      },
    },

    {
    name: "playwright_read_feature",
    description: [
      "Read and parse a Cucumber feature file.",
      "Use this to extract scenarios and steps before generating Playwright automation."
    ].join(" "),
    inputSchema: {
      type: "object",
      required: ["path"],
      properties: {
        path: {
          type: "string",
          description: "Relative path to the feature file from project root. Example: features/login.feature"
        }
      }
    }
  },

  {
    name: "playwright_extract_elements",
    description: [
      "Open webpage and extract interactive elements for automation generation."
    ].join(" "),
    inputSchema: {
      type: "object",
      required: ["url"],
      properties: {
        url: {
          type: "string",
          description: "Web page URL"
        }
      }
    }
  },

  {
    name: "playwright_read_file",
    description: [
      "Read any source file inside the project.",
      "Use this to understand existing framework structure before updating files."
    ].join(" "),
    inputSchema: {
      type: "object",
      required: ["path"],
      properties: {
        path: {
          type: "string",
          description: "Relative file path from project root"
        }
      }
    }
  },

  {
    name: "playwright_write_file",
    description: [
      "Create or overwrite a file inside the project."
    ].join(" "),
    inputSchema: {
      type: "object",
      required: ["path", "content"],
      properties: {
        path: {
          type: "string"
        },
        content: {
          type: "string"
        }
      }
    }
  }

  ],
}));

server.setRequestHandler(CallToolRequestSchema, async (request) => {
  const name = request.params.name;
  const args = request.params.arguments || {};
  console.error("Tool called:", name);

  if (name === "playwright_list_files") {
    const relativePath = args.path || ".";

    let abs;

    try {
      abs = resolveSafePath(String(relativePath));
    } catch (e) {
      throw new Error(e.message);
    }

    const files = await fs.readdir(abs, {
      withFileTypes: true
    });

    const result = files.map(file => ({
      name: file.name,
      type: file.isDirectory() ? "directory" : "file"
    }));

    return {
      content: [
        {
          type: "text",
          text: JSON.stringify(result, null, 2)
        }
      ]
    };
  }

  if (name === "playwright_list_tests") {
    const result = await runCommand(["test", "--list"]);

    return {
      content: [
        {
          type: "text",
          text: JSON.stringify(result, null, 2),
        },
      ],
    };
  }

  if (name === "playwright_run_tests") {
    const cliArgs = ["test"];

    if (args.grep) {
      cliArgs.push("--grep", args.grep);
    }

    if (args.project) {
      cliArgs.push("--project", args.project);
    }

    const result = await runCommand(cliArgs);

    return {
      content: [
        {
          type: "text",
          text: JSON.stringify(result, null, 2),
        },
      ],
    };
  }

  if (name === "playwright_read_feature") {
    if (!args.path) {
      throw new Error("path is required");
    }

    let abs;

    try {
      abs = resolveSafePath(String(args.path));
    } catch (e) {
      throw new Error(e.message);
    }

    let content;

    try {
      content = await fs.readFile(abs, "utf8");
    } catch (e) {
      throw new Error(`Cannot read feature file '${args.path}': ${e.message}`);
    }

    return {
      content: [
        {
          type: "text",
          text: content,
        },
      ],
    };
  }

  // ── playwright_update_file ──────────────────────────────────────────────
  if (name === "playwright_update_file") {

    if (!args.path) {
      throw new Error("path is required");
    }

    if (!args.content) {
      throw new Error("content is required");
    }

    let abs;

    try {
      abs = resolveSafePath(String(args.path));
    } catch (e) {
      throw new Error(e.message);
    }

    let existingContent;

    try {
      existingContent = await fs.readFile(abs, "utf8");
    } catch (e) {
      throw new Error(
        `Cannot read file '${args.path}': ${e.message}`
      );
    }

    // Simple append strategy
    // Insert before the last closing brace
    const insertionPoint =
      existingContent.lastIndexOf("}");

    if (insertionPoint === -1) {
      throw new Error(
        "Could not find class closing brace"
      );
    }

    const updatedContent =
      existingContent.slice(0, insertionPoint) +
      "\n\n" +
      String(args.content) +
      "\n\n" +
      existingContent.slice(insertionPoint);

    await fs.writeFile(
      abs,
      updatedContent,
      "utf8"
    );

    return {
      content: [
        {
          type: "text",
          text: `File updated successfully: ${args.path}`
        }
      ]
    };
  }
    // ── playwright_extract_elements ───────────────────────────────────────────
  if (name === "playwright_extract_elements") {

    if (!args.url) {
      throw new Error("url is required");
    }

    const script = `
      const { chromium } = require('playwright');

      (async () => {

        const browser = await chromium.launch();

        const page = await browser.newPage();

        await page.goto(${JSON.stringify(args.url)}, {
          waitUntil: 'networkidle',
          timeout: 30000
        });

        const elements = await page.locator(
          'input, button, a, select, textarea'
        ).evaluateAll((els) => {

          return els.map(el => ({
            tag: el.tagName,
            text: el.innerText,
            id: el.id,
            name: el.getAttribute('name'),
            placeholder: el.getAttribute('placeholder'),
            type: el.getAttribute('type'),
            testid: el.getAttribute('data-testid'),
            aria: el.getAttribute('aria-label')
          }));

        });

        console.log(JSON.stringify(elements, null, 2));

        await browser.close();

      })().catch(err => {
        console.error(err);
        process.exit(1);
      });
    `;

    const child = spawn(
      process.execPath,
      ["-e", script],
      {
        cwd: PROJECT_ROOT,
        shell: false
      }
    );

    let stdout = "";
    let stderr = "";

    child.stdout.on("data", (chunk) => {
      stdout += chunk.toString();
    });

    child.stderr.on("data", (chunk) => {
      stderr += chunk.toString();
    });

    const result = await new Promise((resolve) => {

      child.on("close", (code) => {

        resolve({
          code,
          stdout,
          stderr
        });

      });

    });

    if (result.code !== 0) {
      throw new Error(result.stderr);
    }

    return {
      content: [
        {
          type: "text",
          text: result.stdout
        }
      ]
    };
  }

  if (name === "playwright_read_file") {

    if (!args.path) {
      throw new Error("path is required");
    }

    let abs;

    try {
      abs = resolveSafePath(String(args.path));
    } catch (e) {
      throw new Error(e.message);
    }

    let content;

    try {
      content = await fs.readFile(abs, "utf8");
    } catch (e) {
      throw new Error(
        `Cannot read file '${args.path}': ${e.message}`
      );
    }

    return {
      content: [
        {
          type: "text",
          text: content
        }
      ]
    };
  }

  if (name === "playwright_write_file") {

    if (!args.path) {
      throw new Error("path is required");
    }

    if (!args.content) {
      throw new Error("content is required");
    }

    let abs;

    try {
      abs = resolveSafePath(String(args.path));
    } catch (e) {
      throw new Error(e.message);
    }

    await fs.mkdir(
      path.dirname(abs),
      { recursive: true }
    );

    await fs.writeFile(
      abs,
      String(args.content),
      "utf8"
    );

    return {
      content: [
        {
          type: "text",
          text: `File written successfully: ${args.path}`
        }
      ]
    };
  }

  throw new Error(`Unknown tool: ${name}`);
});

async function main() {
  const transport = new StdioServerTransport();
  await server.connect(transport);
}

main();