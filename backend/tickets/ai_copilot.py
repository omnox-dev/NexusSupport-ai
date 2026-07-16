import os
import json
import logging
import google.generativeai as genai

logger = logging.getLogger(__name__)

class AICopilotService:
    @staticmethod
    def _get_api_key():
        return os.environ.get("GEMINI_API_KEY", "")

    @classmethod
    def analyze_message(cls, content, history_messages=None):
        """
        Analyzes ticket message content and conversation history.
        Returns:
            dict: {
                "sentiment": "SATISFIED" | "NEUTRAL" | "FRUSTRATED" | "ANGRY",
                "summary": str (1-sentence summary of customer problem),
                "suggested_reply": str (polite draft response for agent)
            }
        """
        api_key = cls._get_api_key()
        
        # Build conversation thread details for context
        history_text = ""
        if history_messages:
            history_text = "Conversation History:\n"
            for msg in history_messages:
                role = "Agent" if msg.get("is_agent") else "Customer"
                history_text += f"- {role}: {msg.get('content')}\n"

        prompt = f"""
        You are an AI Support Copilot. Your job is to analyze the customer's message, classify their sentiment, write a 1-sentence summary, and draft a suggested reply for the support agent.
        
        {history_text}
        Latest Customer Message: "{content}"
        
        Respond ONLY with a valid JSON object matching this structure:
        {{
            "sentiment": "SATISFIED" | "NEUTRAL" | "FRUSTRATED" | "ANGRY",
            "summary": "Concise 1-sentence explanation of what the user needs or is reporting",
            "suggested_reply": "A professional, polite, and helpful draft response addressing their specific query"
        }}
        """

        if api_key:
            try:
                genai.configure(api_key=api_key)
                model = genai.GenerativeModel('gemini-2.5-flash')
                response = model.generate_content(prompt)
                
                response_text = response.text.strip()
                # Clean code blocks from markdown if Gemini wraps in ```json ... ```
                if response_text.startswith("```"):
                    lines = response_text.splitlines()
                    if lines[0].startswith("```"):
                        lines = lines[1:]
                    if lines[-1].startswith("```"):
                        lines = lines[:-1]
                    response_text = "\n".join(lines).strip()
                
                data = json.loads(response_text)
                # Ensure fields exist
                if data.get("sentiment") in ["SATISFIED", "NEUTRAL", "FRUSTRATED", "ANGRY"]:
                    return data
            except Exception as e:
                logger.error(f"Gemini API Error: {str(e)}. Falling back to local rules engine.")
                # Fall through to mock engine on failure

        # --- Rule-Based Local Fallback Engine ---
        content_lower = content.lower()
        
        # 1. Sentiment Heuristics
        sentiment = "NEUTRAL"
        if any(w in content_lower for w in ["angry", "upset", "terrible", "worst", "hate", "charge me", "refund", "broken", "useless", "scam"]):
            sentiment = "ANGRY"
        elif any(w in content_lower for w in ["slow", "delayed", "waiting", "fail", "error", "bug", "crash", "stuck", "frustrated", "cant access"]):
            sentiment = "FRUSTRATED"
        elif any(w in content_lower for w in ["thanks", "thank you", "great", "solved", "fixed", "awesome", "perfect", "appreciate"]):
            sentiment = "SATISFIED"

        # 2. Category & Summary Heuristics
        summary = "User has an inquiry."
        suggested_reply = ""
        
        if "password" in content_lower or "login" in content_lower or "account" in content_lower or "reset" in content_lower:
            summary = "Customer is experiencing account access or password reset difficulties."
            suggested_reply = "Hi there, I understand you're having trouble accessing your account. I would be happy to help reset your password or verify your login credentials. Could you please confirm the registered email address so I can send a secure reset link?"
        elif "bill" in content_lower or "charge" in content_lower or "invoice" in content_lower or "payment" in content_lower or "refund" in content_lower:
            summary = "Customer is querying a billing charge or requesting a refund."
            suggested_reply = "Thank you for reaching out. I've flagged this for our billing department. Could you please share the invoice number or transaction date? We will review the charges immediately and process any necessary adjustments."
        elif "slow" in content_lower or "down" in content_lower or "error" in content_lower or "bug" in content_lower or "api" in content_lower or "server" in content_lower:
            summary = "Customer is reporting a technical issue or server error."
            suggested_reply = "We apologize for the technical inconvenience. Our engineering team is currently looking into this. Could you please share a screenshot of the error, or provide the steps to reproduce it? This will help us resolve the issue much faster."
        else:
            summary = f"Customer has submitted a inquiry regarding: '{content[:40]}...'"
            suggested_reply = "Hi! Thank you for reaching out to our support team. We've received your query and one of our dedicated agents is looking into it. We will get back to you with a detailed update shortly. Let us know if you have any additional details to add!"

        if sentiment == "ANGRY":
            suggested_reply = "Dear Customer, I am sincerely sorry to hear about your experience. I understand your frustration and we are prioritizing this immediately. " + suggested_reply
        elif sentiment == "FRUSTRATED":
            suggested_reply = "Hi there, I apologize for the trouble and delay you are experiencing. " + suggested_reply

        return {
            "sentiment": sentiment,
            "summary": summary,
            "suggested_reply": suggested_reply
        }
