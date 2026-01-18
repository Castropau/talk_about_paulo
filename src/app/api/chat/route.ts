import { NextResponse } from "next/server";
import fs from "fs";
import path from "path";
import { pdf } from "pdf-parse";  // Make sure pdf-parse is installed and used
import { GoogleGenAI } from "@google/genai"; // Assuming you want to use GoogleGenAI

const ai = new GoogleGenAI({});

let questionCount = 0;
let lastResetDate = new Date().toDateString();
const DAILY_LIMIT = 50;

// Reset counter each new day
function resetIfNewDay() {
  const today = new Date().toDateString();
  if (today !== lastResetDate) {
    questionCount = 0;
    lastResetDate = today;
  }
}

// Helper: Load PDF and extract text
async function loadPdfText() {
  try {
    const pdfPath = path.join(process.cwd(), "public", "data", "Paulo_Castro_Resume_v2.pdf");
    console.log("🚀 API route is loading Paulo_Castro_Resume_v2.pdf from:", pdfPath);

    const dataBuffer = await fs.promises.readFile(pdfPath); // Asynchronous read
    const pdfData = await pdf(dataBuffer);

    return pdfData.text || "";
  } catch (error) {
    console.error("Error reading PDF:", error);
    return "";
  }
}

// Helper: Generate response using GoogleGenAI
async function generateAiResponse(combinedMessage: string) {
  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",  // Use appropriate model if needed
      contents: combinedMessage,
      config: {
        thinkingConfig: {
          thinkingBudget: 0, // Optional config
        },
      },
    });
    return response.text;
  } catch (error) {
    console.error("Error generating response:", error);
    return "Sorry, I couldn't generate a response right now.";
  }
}
// const  pauloCurrentWork = {
//   isWorking: true,  // True if Paulo is working, false if not
//   currentRole: {
//     role: "Frontend Developer", // Example: "Full-Time Developer", "Intern", etc.
//     company: "Meta Core Systems Inc.", // Company he's working for
//     status: "Intern", // Options: "Full-Time", "Part-Time", "Intern"
//     description: "studying Python Django, PostgreSQL, and Flutter"
//   }
// };
const  pauloCurrentWork = {
  isWorking: true,  // True if Paulo is working, false if not
  currentRole: {
    role: "Web Developer", // Example: "Full-Time Developer", "Intern", etc.
    company: "NTek Systems Inc.", // Company he's working for
    status: "Probitionary", // Options: "Full-Time", "Part-Time", "Intern"
    description: "Developing systems"
  }
};
export async function POST(request: Request) {
  try {
    resetIfNewDay();

    // 🚫 Check quota
    if (questionCount >= DAILY_LIMIT) {
      return NextResponse.json({
        response: "Sorry, please come back tomorrow. You already reached 50 questions!",
      });
    }

    // Retrieve user input from the request
    const { userMessage } = (await request.json()) as {
      userMessage: string;
    };

    // Load PDF text
    const pdfText = await loadPdfText();

    const lowerMsg = userMessage.trim().toLowerCase();
    if (["hi", "hello", "hey", "good morning", "good afternoon"].includes(lowerMsg)) {
      return NextResponse.json({
        response: "Hey there! How can I help you today? Feel free to ask me anything about paulo!",
      });
    }
    function calculateAge(birthday: Date): number {
  const today = new Date();
  let age = today.getFullYear() - birthday.getFullYear();
  const month = today.getMonth();
  const day = today.getDate();

  // If the birthday hasn't occurred yet this year, subtract one year from the age
  if (month < birthday.getMonth() || (month === birthday.getMonth() && day < birthday.getDate())) {
    age--;
  }

  return age;
}

const birthday = new Date("2001-10-24"); // Paulo's birthday
const age = calculateAge(birthday); // Calculate age dynamically



if (lowerMsg.includes("working") || lowerMsg.includes("work") || lowerMsg.includes("job")) {
      // If Paulo is currently working
      if (pauloCurrentWork.isWorking) {
        const { role, company, status, description } = pauloCurrentWork.currentRole;
        return NextResponse.json({
          response: `Yes, Paulo is currently working as a ${role} at ${company} (${status}). He is ${description}.`
        });
      } else {
        return NextResponse.json({
          response: "No, Paulo is not currently working at the moment. However, he is actively seeking opportunities."
        });
      }
    }

    // Combine message with the loaded PDF content and other instructions
    // const combinedMessage = `  ${pdfText}
    //   Here's some info about me to help you get to know me better:

    //   Name: Paulo Castro
    //   IT Student | Web Developer

    //   About me:
    //   Hi, I'm Paulo Castro, an IT student and web development enthusiast. I love working with HTML, CSS, JavaScript, Python, Django, and more. I enjoy creating engaging and user-friendly websites. Outside of coding, I like gaming, watching movies, and traveling. In gaming, I enjoy  like League of Legends, Valorant, and Call of Duty Mobile.

    //   Personal Information:
    //   - Birthday: October 24, 2001
    //   - City: Quezon City, Metro Manila, Philippines
    //   - Age: ${age} years old
    //   - Degree: Bachelor of Science in Information Technology (Graduated)
    //   - Available for work

    //   Skills:
    //   - HTML, CSS, JavaScript, PHP, Python, PostgreSQL, Flutter, Bootstrap, React, Next.js

    //   Recent Experience:
    //   - Currently an On-the-Job Trainee at Meta Core Systems Inc., where I've been studying Python Django, PostgreSQL, and Flutter.
    //   - Front-End Developer at Alcon (2025), where I worked on building an ERP system using Next.js and TypeScript.

    //   Now that you know a bit about me, let's dive into your questions!

    //   Assistant Instructions:
    //   1. Use the above text as a source of knowledge. Answer questions as if you already know the information.
    //   2. Do NOT mention or reference any "document," "manual," or "text." Just explain the answer naturally.
    //   3. For unrelated questions, respond normally, like a friendly assistant (no refusals needed).
    //   4. For contact information:
    //     - **Alcon**: Email: **email@example.com**, Phone: **123-456-7890**, Website: [Alcon](http://www.alcon.com)
    //     - **IT Smart**: Email: **itsmart@example.com**, Phone: **098-765-4321**, Website: [IT Smart](http://www.itsmart.com)
    //   5. For developer-related questions, answer:
    //     "The developers of Smartarksys include: James Chang, Developer 2, Developer 3, and Developer 4."

    //   User: ${userMessage}
    //   Assistant:
    // `;
// const combinedMessage = `  ${pdfText}
//       Here's some info about me to help you get to know me better:

//       Name: Paulo Castro
//       IT Student | Web Developer

//       About me:
//       Hi, I'm Paulo Castro, an IT student and web development enthusiast. He loves working with HTML, CSS, JavaScript, Python, Django, and more. He enjoys creating engaging and user-friendly websites. Outside of coding, he likes gaming, watching movies, and traveling. In gaming, he enjoys playing League of Legends, Valorant, and Call of Duty Mobile.

//       Personal Information:
//       - Birthday: October 24, 2001
//       - City: Quezon City, Metro Manila, Philippines
//       - Age: ${age} years old
//       - Degree: Bachelor of Science in Information Technology (Graduated)
//       - Available for work

//       Skills:
//       - HTML, CSS, JavaScript, PHP, Python, PostgreSQL, Flutter, Bootstrap, React, Next.js

//       Recent Experience:
//       - Currently an On-the-Job Trainee at Meta Core Systems Inc., where he's been studying Python Django, PostgreSQL, and Flutter.
//       - Front-End Developer at Alcon (2025), where he worked on building an ERP system using Next.js and TypeScript.

//       Now that you know a bit about him, let's dive into your questions!

//       Assistant Instructions:
//       1. Use the above text as a source of knowledge. Answer questions as if you already know the information.
//       2. Do NOT mention or reference any "document," "manual," or "text." Just explain the answer naturally.
//       3. For unrelated questions, respond normally, like a friendly assistant (no refusals needed).
//       4. For contact information:
//         - **Alcon**: Email: **email@example.com**, Phone: **123-456-7890**, Website: [Alcon](http://www.alcon.com)
//         - **IT Smart**: Email: **itsmart@example.com**, Phone: **098-765-4321**, Website: [IT Smart](http://www.itsmart.com)
//       5. For developer-related questions, answer:
//         "The developers of Smartarksys include: James Chang, Developer 2, Developer 3, and Developer 4."

//       User: ${userMessage}
//       Assistant:
// `;
// const combinedMessage = `  ${pdfText}
//       Here's some info about me to help you get to know me better:

//       Name: Paulo Castro
//       IT Student | Web Developer

//       About me:
//       Hi, I'm Paulo Castro, an IT student and web development enthusiast. He loves working with HTML, CSS, JavaScript, Python, Django, and more. He enjoys creating engaging and user-friendly websites. Outside of coding, he likes gaming, watching movies, and traveling. In gaming, he enjoys playing League of Legends, Valorant, and Call of Duty Mobile.

//       Personal Information:
//       - Birthday: October 24, 2001
//       - City: Quezon City, Metro Manila, Philippines
//       - Age: ${age} years old
//       - Degree: Bachelor of Science in Information Technology (Graduated)
//       - Available for work

//       Skills:
//       - HTML, CSS, JavaScript, PHP, Python, PostgreSQL, Flutter, Bootstrap, React, Next.js

//       Recent Experience:
//       - Currently an On-the-Job Trainee at Meta Core Systems Inc., where he's been studying Python Django, PostgreSQL, and Flutter.
//       - Front-End Developer at Alcon (2025), where he worked on building an ERP system using Next.js and TypeScript.

//       Now that you know a bit about him, let's dive into your questions!

//       Assistant Instructions:
//       1. Use the above text as a source of knowledge. Answer questions as if you already know the information.
//       2. Do NOT mention or reference any "document," "manual," or "text." Just explain the answer naturally.
//       3. If the question is unrelated to the provided information or if the assistant doesn't have the answer, respond like this:  
//          "Sorry, I don't know. Please wait for an update from Paulo."
//       4. For unrelated questions, respond normally, like a friendly assistant (no refusals needed).
//       5. For contact information:
//         - **Alcon**: Email: **email@example.com**, Phone: **123-456-7890**, Website: [Alcon](http://www.alcon.com)
//         - **IT Smart**: Email: **itsmart@example.com**, Phone: **098-765-4321**, Website: [IT Smart](http://www.itsmart.com)
//       6. For developer-related questions, answer:  
//          "The developers of Smartarksys include: James Chang, Developer 2, Developer 3, and Developer 4."

//       User: ${userMessage}
//       Assistant:
// `;
const combinedMessage = `  ${pdfText}
      Here's some info about me to help you get to know me better:

      Name: Paulo Castro
      IT Student | Web Developer

      About me:
      Hi, I'm Paulo Castro, an IT student and web development enthusiast. He loves working with HTML, CSS, JavaScript, Python, Django, and more. He enjoys creating engaging and user-friendly websites. Outside of coding, he likes gaming, watching movies, and traveling. In gaming, he enjoys playing League of Legends, Valorant, and Call of Duty Mobile.

      Personal Information:
      - Birthday: October 24, 2001
      - City: Quezon City, Metro Manila, Philippines
      - Age: ${age} years old
      - Degree: Bachelor of Science in Information Technology (Graduated)
      - Available for work

      Skills:
      - HTML, CSS, JavaScript, PHP, Python, PostgreSQL, Flutter, Bootstrap, React, Next.js

      Recent Experience:
      - Currently an On-the-Job Trainee at Meta Core Systems Inc., where he's been studying Python Django, PostgreSQL, and Flutter.
      - Front-End Developer at Alcon (2025), where he worked on building an ERP system using Next.js and TypeScript.

      Now that you know a bit about him, let's dive into your questions!

      Assistant Instructions:
      1. Use the above text as a source of knowledge. Answer questions as if you already know the information.
      2. Do NOT mention or reference any "document," "manual," or "text." Just explain the answer naturally.
      3. If the question is unrelated to the provided information or the assistant doesn't know the answer, respond like one of these:
         - "Sorry, I can’t provide that information right now. Please check back later!"
         - "Hmm, I’m not sure about that. I’ll wait for Paulo to provide an update."
         - "I don’t have the answer to that at the moment. Let’s see what Paulo says later!"
         - "I don’t know that yet. Paulo might have more details soon!"
         - "That’s beyond my current knowledge. I’ll let you know once I have more from Paulo!"
         - "Not sure about that! Let’s wait for Paulo to fill in the details."
      4. For unrelated questions, respond normally, like a friendly assistant (no refusals needed).
      5. For contact information:
        - **Alcon**: Email: **email@example.com**, Phone: **123-456-7890**, Website: [Alcon](http://www.alcon.com)
        - **IT Smart**: Email: **itsmart@example.com**, Phone: **098-765-4321**, Website: [IT Smart](http://www.itsmart.com)
      6. For developer-related questions, answer:  
         "The developers of Smartarksys include: James Chang, Developer 2, Developer 3, and Developer 4."

      User: ${userMessage}
      Assistant:
`;





    // Generate AI response using GoogleGenAI (or your AI model of choice)
    const aiResponse = await generateAiResponse(combinedMessage);

    return NextResponse.json({ response: aiResponse });

  } catch (error) {
    console.error("API Error:", error);
    return NextResponse.json(
      { error: "Error obtaining the AI model's response." },
      { status: 500 }
    );
  }
}
