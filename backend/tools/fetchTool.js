import { tool } from "@langchain/core/tools";
import ateve from "../config/ateve.js";
import  z  from "zod";
const fetchTool = tool(
  async ({ url }) => {
    const response = await ateve.fetch({
      url
    })
    console.log(response)
    return response
  },

  {
    name: "fetch_tool",
    description: "Fetch content from a specific URL.",
    schema: z.object({
      url: z.string().describe("The URL to fetch")
    })
  }
)

export default fetchTool;