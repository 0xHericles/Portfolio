![image](assets/readme-photo.png)
 
# World's first AI portfolio 🤖✨  

**Static portfolios are dead.**  
So I built [toukoum.fr](https://toukoum.fr).

Instead of making you scroll endlessly, my portfolio adapts to *you*.  
Ask a question — my AI avatar replies instantly.

## 👇 What can you ask?

- 🧠 **Tech recruiter?** Ask about my stack & results  
- 💻 **Dev?** Dive into my code & mindset  
- 🧑‍🤝‍🧑 **Friend or family?** See what I’ve been working on  

---

This is not a portfolio.  
It’s a **conversation tailored to your curiosity**.

➡️ **Try it now:** [https://toukoum.fr](https://toukoum.fr)  
*What will you ask?*

## 🚀 How to run

Want to run this project locally? Here's what you need:

### Prerequisites
- **Node.js** (v18 or higher)
- **pnpm** package manager
- **OpenAI API token** (for AI chat functionality)
- **GitHub token** (for GitHub integration features)
- **Vapi API key** (optional, for voice call feature with 11labs)

### Setup
1. **Clone the repository**
   ```bash
   git clone <your-repo-url>
   cd portfolio
   ```

2. **Install dependencies**
   ```bash
   pnpm install
   ```

3. **Environment variables**
   Create a `.env.local` file in the root directory:
   ```env
   OPENAI_API_KEY=your_openai_api_key_here
   GITHUB_TOKEN=your_github_token_here
   
   # Optional: For voice call feature
   NEXT_PUBLIC_VAPI_PUBLIC_KEY=your_vapi_public_key_here
   NEXT_PUBLIC_VAPI_ASSISTANT_ID=your_assistant_id_here
   ```

4. **Run the development server**
   ```bash
   pnpm dev
   ```

5. **Open your browser**
   Navigate to `http://localhost:3000`

### Getting your **tokens**
- **OpenAI API Key**: Get it from [platform.openai.com](https://platform.openai.com/api-keys)
- **GitHub Token**: Generate one at [github.com/settings/tokens](https://github.com/settings/personal-access-tokens) with repo access
- **Vapi Setup**: See [VAPI_SETUP.md](./VAPI_SETUP.md) for detailed instructions on setting up voice calling with 11labs

### Voice Call Feature 🎙️
The portfolio includes a voice call feature powered by Vapi and 11labs. Click the phone button in the chat interface to have a voice conversation! See [VAPI_SETUP.md](./VAPI_SETUP.md) for setup instructions.



#### 🔖 Tags

`#AIPortfolio` `#InnovationInTech` `#DigitalResume` `#JobSearch` `#TechInnovation` `#WebDevelopment` `#FutureTech`
