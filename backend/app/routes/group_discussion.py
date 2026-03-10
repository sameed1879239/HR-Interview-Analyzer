import json
from fastapi import APIRouter, HTTPException, Depends
from pydantic import BaseModel
from typing import List, Optional
from app.services.gd_model_service import gd_service
from app.auth.jwt_handler import get_current_user_id

router = APIRouter(prefix="/gd", tags=["Group Discussion"])

class GenerateResponseRequest(BaseModel):
    topic: str
    scenario: str
    history: List[dict]  # list of {"speaker": "AI1", "message": "..."}
    ai_role: str
    ai_name: str
    round_num: int

class EvaluationRequest(BaseModel):
    topic: str
    history: List[dict] # {speaker: "User"|"AI1"..., message: "..."}
    user_duration_seconds: int

@router.post("/generate-topic")
async def generate_topic(user_id: int = Depends(get_current_user_id)):
    try:
        # Prompt TinyLlama for a topic
        system_prompt = "You are an assistant that generates interesting group discussion topics."
        user_prompt = "Generate a single interesting Group Discussion topic about technology, society, or business. Provide a 'Topic:' and a short 'Scenario:' describing the context."
        
        reply = gd_service.generate_text([
            {"role": "system", "content": system_prompt},
            {"role": "user", "content": user_prompt}
        ])
        
        # Parse topic and scenario naively
        topic = "Technology and Future"
        scenario = "Discuss the impact of AI on jobs."
        
        for line in reply.split('\n'):
            if line.lower().startswith('topic:'):
                topic = line.split(':', 1)[1].strip()
            elif line.lower().startswith('scenario:'):
                scenario = line.split(':', 1)[1].strip()

        # Generate image based on topic via Pollinations API
        image_b64 = gd_service.generate_image_base64(f"abstract illustration of {topic} business discussion")

        return {
            "status": "success",
            "topic": topic,
            "scenario": scenario,
            "image": image_b64
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@router.post("/generate-response")
async def generate_response(req: GenerateResponseRequest, user_id: int = Depends(get_current_user_id)):
    try:
        profiles = {
            "AI1": "You are a logical analyst. Base arguments on facts and data. Be concise.",
            "AI2": "You are an aggressive debater. Challenge others' points strongly but politely.",
            "AI3": "You are a neutral thinker. Look at both sides of the argument.",
            "AI4": "You are a creative problem solver. Propose unique and out-of-the-box solutions."
        }
        
        persona = profiles.get(req.ai_name, "You are a participant in a group discussion.")
        
        system_prompt = f"You are {req.ai_name}. {persona}\nTopic: {req.topic}\nScenario: {req.scenario}\nThis is Round {req.round_num} of the discussion."
        if req.round_num == 1:
            system_prompt += " Provide your initial opinion on the topic in 2-3 sentences."
        else:
            system_prompt += " React to the previous statements and provide a counter-argument or supporting point in 2-3 sentences."
        
        # Build conversation context
        context_msg = "Here is the discussion so far:\n"
        for msg in req.history[-4:]: # include last few messages for context
            context_msg += f"{msg['speaker']}: {msg['message']}\n"
        context_msg += f"\nNow it's your turn, {req.ai_name}. Give your response directly without adding any prefix."

        reply = gd_service.generate_text([
            {"role": "system", "content": system_prompt},
            {"role": "user", "content": context_msg}
        ])
        
        return {"status": "success", "response": reply}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@router.post("/evaluate")
async def evaluate_discussion(req: EvaluationRequest, user_id: int = Depends(get_current_user_id)):
    try:
        user_messages = [m['message'] for m in req.history if m['speaker'] == 'User']
        user_text = "\n".join(user_messages)
        
        # Calculate speaking time score
        speaking_time_score = min(100, int((req.user_duration_seconds / 60) * 100))
        
        # Build prompt for evaluation
        system_prompt = "You are an expert HR Interviewer evaluating a candidate's Group Discussion performance."
        eval_prompt = f"""
        Topic: {req.topic}
        User's Speaking Duration: {req.user_duration_seconds} seconds
        User's Statements (in order):
        {user_text}
        
        Evaluate the user's performance and provide your analysis in valid JSON format ONLY with the following structure:
        {{
            "scores": {{
                "Relevance": <0-100>,
                "Argument Strength": <0-100>,
                "Communication": <0-100>,
                "Leadership": <0-100>
            }},
            "feedback": {{
                "strengths": ["...", "..."],
                "improvements": ["...", "..."],
                "suggestions": ["...", "..."]
            }}
        }}
        """

        # Generate evaluation using the gd_service
        reply = gd_service.generate_text([
            {"role": "system", "content": system_prompt},
            {"role": "user", "content": eval_prompt}
        ])

        # Parse JSON
        try:
            # Clean up potential markdown formatting block
            clean_reply = reply.strip()
            if clean_reply.startswith("```json"):
                clean_reply = clean_reply[7:]
            if clean_reply.endswith("```"):
                clean_reply = clean_reply[:-3]
                
            eval_data = json.loads(clean_reply.strip())
            
            relevance_score = eval_data.get("scores", {}).get("Relevance", 75)
            argument_strength = eval_data.get("scores", {}).get("Argument Strength", 75)
            communication = eval_data.get("scores", {}).get("Communication", 75)
            leadership = eval_data.get("scores", {}).get("Leadership", 75)
            
            feedback_obj = eval_data.get("feedback", {
                "strengths": ["Active participation"],
                "improvements": ["Needs more data points"],
                "suggestions": ["Try to engage others more"]
            })
            
        except Exception as e:
            print("Failed to parse evaluation JSON:", e, reply)
            # Fallback scores
            relevance_score = 75 + min(20, len(user_text)//20)
            argument_strength = 70 + min(25, len(user_text)//25)
            communication = 80
            leadership = 75
            feedback_obj = {
                "strengths": ["Participated in the discussion"],
                "improvements": ["Provide more substantial arguments"],
                "suggestions": ["Try to structure your thoughts better"]
            }

        overall = int((speaking_time_score + relevance_score + argument_strength + communication + leadership) / 5)

        # Generate fake AI scores slightly around User score
        import random
        ai_scores = {
            "AI1": random.randint(75, 95),
            "AI2": random.randint(70, 90),
            "AI3": random.randint(65, 85),
            "AI4": random.randint(60, 80)
        }

        # Format scorecard
        leaderboard = [{"participant": "User", "score": overall}]
        for ai, score in ai_scores.items():
            leaderboard.append({"participant": ai, "score": score})
        
        # Sort desc
        leaderboard.sort(key=lambda x: x["score"], reverse=True)
        
        # Generate Engagement data across rounds (mock data for the chart)
        rounds = req.history[-1].get("round_num", 3) if req.history else 3
        engagement_data = []
        for r in range(1, 4):
            engagement_data.append({
                "round": f"Round {r}",
                "User": random.randint(40, 90),
                "AI_Average": random.randint(50, 85)
            })

        return {
            "status": "success",
            "leaderboard": leaderboard,
            "detailed_scores": {
                "Speaking Time": speaking_time_score,
                "Relevance": relevance_score,
                "Argument Strength": argument_strength,
                "Communication": communication,
                "Leadership": leadership
            },
            "structured_feedback": feedback_obj,
            "engagement_data": engagement_data,
            "ai_speaking_time": max(0, 180 - req.user_duration_seconds) # Approximate discussion takes 3 mins
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
