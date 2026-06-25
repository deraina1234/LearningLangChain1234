import 'dotenv/config';
import { ChatOpenRouter } from "@langchain/openrouter";

const model = new ChatOpenRouter({
    model: "cohere/north-mini-code:free",
    apiKey: process.env.OPENROUTER_API_KEY,
});

// ask model to plan the task
const planResponse = await model.invoke(
    `You are a soccer geek. 
     Produce a JSON array of 3-5 major categories of soccer rules
     Example of these soccer rules include Offsides, Ball Going out of Bounds, difference between freekick and penalties (when is either one awarded), when do player recieve a yellow vs red card...
     Respond ONLY with valid JSON, no explanation.
     Example format:
     ["Scoring", "Fouls", ...]`
);

//parse plan 
const categories = JSON.parse(planResponse.content);
console.log("Plan:", categories);

// execute each step
const ruleSummaries = [];
for (const category of categories) {
    const result = await model.invoke(
        `Summarize each rule in a sentence: ${category}`
    );
    ruleSummaries.push(`${category}: ${result.content}`);
}

// combine into one final result
const allRules = ruleSummaries.join("\n\n");
console.log("\nRules of soccer:\n", allRules);

// choose a rule to dive further into
const chosenRule = await model.invoke(
    `Here are just a few rules of Soccer: "${allRules}".
     Select one specific rule to dive into
     Reply with: The rule I chose to examine is (name of specific rule).`
);

// use result from the last step for this step
const explanation = await model.invoke(
    `Here is the soccer rule: "${chosenRule.content}".
     Explain how the rule works, in 3 bullet points.`
);

console.log("\nChosen rule (picked by the model):\n", chosenRule.content);
console.log("\nHow it works:\n", explanation.content);