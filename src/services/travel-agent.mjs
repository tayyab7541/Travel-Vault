
import { generateText } from "ai";
import { google } from "@ai-sdk/google";

import { system_prompt } from "./system-prompt.mjs";

export default async function travel_agent(message) {

    const result = await generateText({

        model: google("gemini-3.5-flash-lite"),
        system: system_prompt,

        prompt: message

    });

    return result.text;
}
