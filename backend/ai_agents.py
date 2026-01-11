# AI Agents for Amartha.io Modules
# Using Emergent LLM Key via OpenAI SDK

import os
from openai import AsyncOpenAI
from typing import Dict, Any, Optional
import json
import logging

logger = logging.getLogger(__name__)

EMERGENT_LLM_KEY = os.environ.get('EMERGENT_LLM_KEY', '')

# Initialize OpenAI client with Emergent key
client = AsyncOpenAI(
    api_key=EMERGENT_LLM_KEY,
    base_url="https://api.openai.com/v1"
)

# ==================== HEALTH OS AI AGENT ====================

async def health_ai_agent(report_text: str, user_profile: Dict[str, Any], is_trial: bool = False) -> Dict[str, Any]:
    """
    HealthOS AI Agent - Analyzes health reports and generates personalized plans
    """
    try:
        prompt = f"""You are a professional health AI assistant. Analyze the following health report and user profile, then provide a comprehensive health analysis.

USER PROFILE:
- Name: {user_profile.get('name', 'User')}
- Age: {user_profile.get('age', 'Not provided')}
- Gender: {user_profile.get('gender', 'Not provided')}
- Weight: {user_profile.get('weight', 'Not provided')}
- Height: {user_profile.get('height', 'Not provided')}
- Medical Conditions: {user_profile.get('medical_conditions', 'None mentioned')}

HEALTH REPORT DATA:
{report_text}

Please provide a detailed analysis with:
1. Health Risk Score (0-100, where 0 is excellent, 100 is critical)
2. Key Health Indicators Analysis
3. 7-Day Detailed Diet Plan (breakfast, lunch, dinner with timings)
4. Meal Timings Schedule
5. Exercise Recommendations
6. Supplement Suggestions (if needed)
7. Important Warnings/Precautions
8. Recovery Roadmap (week-by-week for 4 weeks)

Format your response as a JSON object with these keys:
{{
  "risk_score": number,
  "health_indicators": {{}},
  "diet_plan": [{{
    "day": string,
    "breakfast": {{"time": string, "meal": string, "calories": string}},
    "lunch": {{"time": string, "meal": string, "calories": string}},
    "dinner": {{"time": string, "meal": string, "calories": string}},
    "snacks": string
  }}],
  "exercise_plan": string,
  "supplements": [string],
  "warnings": [string],
  "recovery_roadmap": {{}}
}}

Respond ONLY with valid JSON, no additional text."""

        response = await client.chat.completions.create(
            model="gpt-4o-mini",
            messages=[{"role": "user", "content": prompt}],
            temperature=0.7,
            max_tokens=2000 if not is_trial else 500
        )
        
        result_text = response.choices[0].message.content
        
        # Try to parse JSON
        try:
            result = json.loads(result_text)
        except:
            # If not valid JSON, create structured response
            result = {
                "risk_score": 50,
                "analysis": result_text,
                "diet_plan": [],
                "exercise_plan": "Regular physical activity recommended",
                "supplements": [],
                "warnings": ["Consult a healthcare professional for detailed advice"]
            }
        
        # Apply trial limitation (25% output)
        if is_trial:
            result['trial_limited'] = True
            result['message'] = "🎁 Trial: Showing 25% output. Upgrade for full detailed analysis!"
            # Limit diet plan to 2 days instead of 7
            if 'diet_plan' in result and len(result['diet_plan']) > 2:
                result['diet_plan'] = result['diet_plan'][:2]
        
        return result
        
    except Exception as e:
        logger.error(f"HealthOS AI Agent error: {str(e)}")
        return {
            "error": True,
            "message": "Health analysis failed. Please try again.",
            "details": str(e)
        }


# ==================== EDU OS AI AGENT ====================

async def edu_ai_agent(subject: str, level: str, learning_goals: str, is_trial: bool = False) -> Dict[str, Any]:
    """
    EduOS AI Agent - Creates personalized learning paths and content
    """
    try:
        prompt = f"""You are an expert AI tutor. Create a comprehensive personalized learning plan.

STUDENT PROFILE:
- Subject: {subject}
- Level: {level}
- Learning Goals: {learning_goals}

Create a detailed learning plan with:
1. Skill Assessment Questions (5 questions to gauge current level)
2. Personalized Syllabus (structured topic breakdown)
3. Lesson Plan (day-by-day for 30 days)
4. Study Materials Recommendations
5. Practice Exercises
6. Assessment Criteria
7. Career Pathway in this field

Format as JSON:
{{
  "skill_assessment": [{{
    "question": string,
    "options": [string],
    "correct_answer": string
  }}],
  "syllabus": [{{
    "week": number,
    "topic": string,
    "subtopics": [string],
    "learning_objectives": [string]
  }}],
  "daily_lessons": [{{
    "day": number,
    "topic": string,
    "content_summary": string,
    "duration": string,
    "exercises": [string]
  }}],
  "study_materials": [string],
  "assessment_plan": string,
  "career_path": string
}}

Respond ONLY with valid JSON."""

        response = await client.chat.completions.create(
            model="gpt-4o-mini",
            messages=[{"role": "user", "content": prompt}],
            temperature=0.7,
            max_tokens=2000 if not is_trial else 500
        )
        
        result_text = response.choices[0].message.content
        
        try:
            result = json.loads(result_text)
        except:
            result = {
                "skill_assessment": [],
                "syllabus": [],
                "analysis": result_text,
                "message": "Learning plan created successfully"
            }
        
        # Apply trial limitation
        if is_trial:
            result['trial_limited'] = True
            result['message'] = "🎁 Trial: Showing 25% output. Upgrade for complete syllabus!"
            # Limit to first week only
            if 'syllabus' in result and len(result['syllabus']) > 1:
                result['syllabus'] = result['syllabus'][:1]
            if 'daily_lessons' in result and len(result['daily_lessons']) > 7:
                result['daily_lessons'] = result['daily_lessons'][:7]
        
        return result
        
    except Exception as e:
        logger.error(f"EduOS AI Agent error: {str(e)}")
        return {
            "error": True,
            "message": "Learning plan generation failed. Please try again.",
            "details": str(e)
        }


# ==================== BIZ OS AI AGENT ====================

async def biz_ai_agent(business_type: str, problem_description: str, goals: str, is_trial: bool = False) -> Dict[str, Any]:
    """
    BizOS AI Agent - Business strategy and solution generator
    """
    try:
        prompt = f"""You are a business strategy consultant AI. Analyze the business and provide comprehensive solutions.

BUSINESS PROFILE:
- Business Type: {business_type}
- Current Problem: {problem_description}
- Goals: {goals}

Provide a detailed business solution with:
1. Problem Analysis
2. Market Analysis (industry trends, competition)
3. Comprehensive Business Strategy (step-by-step)
4. Revenue Optimization Ideas (minimum 5 actionable ideas)
5. Marketing Plan (digital + traditional)
6. Target Audience Analysis
7. Implementation Timeline (with milestones)
8. CRM Strategy
9. Sales Script Template
10. Expected Outcomes

Format as JSON:
{{
  "problem_analysis": string,
  "market_analysis": {{
    "industry_trends": [string],
    "competition": string,
    "opportunities": [string]
  }},
  "business_strategy": [{{
    "step": number,
    "action": string,
    "timeline": string,
    "resources_needed": string
  }}],
  "revenue_ideas": [{{
    "idea": string,
    "implementation": string,
    "expected_impact": string
  }}],
  "marketing_plan": {{
    "digital": [string],
    "traditional": [string],
    "budget_allocation": string
  }},
  "target_audience": {{
    "demographics": string,
    "pain_points": [string],
    "value_proposition": string
  }},
  "implementation_timeline": [{{
    "phase": string,
    "duration": string,
    "milestones": [string]
  }}],
  "crm_strategy": string,
  "sales_script": string,
  "expected_outcomes": [string]
}}

Respond ONLY with valid JSON."""

        response = await client.chat.completions.create(
            model="gpt-4o-mini",
            messages=[{"role": "user", "content": prompt}],
            temperature=0.7,
            max_tokens=2500 if not is_trial else 600
        )
        
        result_text = response.choices[0].message.content
        
        try:
            result = json.loads(result_text)
        except:
            result = {
                "problem_analysis": result_text,
                "business_strategy": [],
                "message": "Business strategy created successfully"
            }
        
        # Apply trial limitation
        if is_trial:
            result['trial_limited'] = True
            result['message'] = "🎁 Trial: Showing 25% output. Upgrade for full strategy with CRM & sales scripts!"
            # Limit strategy steps
            if 'business_strategy' in result and len(result['business_strategy']) > 3:
                result['business_strategy'] = result['business_strategy'][:3]
            if 'revenue_ideas' in result and len(result['revenue_ideas']) > 2:
                result['revenue_ideas'] = result['revenue_ideas'][:2]
            # Remove detailed sections
            result.pop('sales_script', None)
            result.pop('crm_strategy', None)
        
        return result
        
    except Exception as e:
        logger.error(f"BizOS AI Agent error: {str(e)}")
        return {
            "error": True,
            "message": "Business strategy generation failed. Please try again.",
            "details": str(e)
        }


# ==================== CREATIX OS AI AGENT ====================

async def creatix_ai_agent(content_type: str, description: str, style: str, is_trial: bool = False) -> Dict[str, Any]:
    """
    CreatixOS AI Agent - Creative content generation (text-based for now)
    """
    try:
        prompt = f"""You are a creative AI assistant. Generate creative content based on requirements.

REQUIREMENTS:
- Content Type: {content_type}
- Description: {description}
- Style: {style}

Generate:
1. Content Concept (detailed idea)
2. Script/Copy (if text-based)
3. Visual Description (for graphics/thumbnails)
4. Color Palette Suggestions
5. Typography Recommendations
6. Call-to-Action Suggestions

Format as JSON:
{{
  "concept": string,
  "script_copy": string,
  "visual_description": string,
  "color_palette": [string],
  "typography": string,
  "cta_suggestions": [string],
  "additional_notes": string
}}

Respond ONLY with valid JSON."""

        response = await client.chat.completions.create(
            model="gpt-4o-mini",
            messages=[{"role": "user", "content": prompt}],
            temperature=0.9,
            max_tokens=1500 if not is_trial else 400
        )
        
        result_text = response.choices[0].message.content
        
        try:
            result = json.loads(result_text)
        except:
            result = {
                "concept": result_text,
                "message": "Creative content generated"
            }
        
        if is_trial:
            result['trial_limited'] = True
            result['message'] = "🎁 Trial: Basic concept only. Upgrade for high-res graphics & full assets!"
            result['quality'] = 'low-res-preview'
        
        return result
        
    except Exception as e:
        logger.error(f"CreatixOS AI Agent error: {str(e)}")
        return {
            "error": True,
            "message": "Creative content generation failed.",
            "details": str(e)
        }


# ==================== CYBER OS AI AGENT ====================

async def cyber_ai_agent(scan_target: str, scan_type: str, is_trial: bool = False) -> Dict[str, Any]:
    """
    CyberOS AI Agent - Security analysis and recommendations
    """
    try:
        prompt = f"""You are a cybersecurity AI expert. Perform a security analysis.

SCAN TARGET:
- Target: {scan_target}
- Scan Type: {scan_type}

Provide:
1. Security Risk Assessment
2. Vulnerability Analysis
3. Threat Detection Results
4. Security Score (0-100)
5. Recommendations for Hardening
6. Action Plan

Format as JSON:
{{
  "security_score": number,
  "risk_level": string,
  "vulnerabilities": [{{
    "type": string,
    "severity": string,
    "description": string,
    "fix": string
  }}],
  "threats_detected": [string],
  "recommendations": [string],
  "action_plan": [{{
    "priority": string,
    "action": string,
    "complexity": string
  }}]
}}

Respond ONLY with valid JSON."""

        response = await client.chat.completions.create(
            model="gpt-4o-mini",
            messages=[{"role": "user", "content": prompt}],
            temperature=0.5,
            max_tokens=1500 if not is_trial else 400
        )
        
        result_text = response.choices[0].message.content
        
        try:
            result = json.loads(result_text)
        except:
            result = {
                "security_score": 50,
                "analysis": result_text,
                "message": "Security scan completed"
            }
        
        if is_trial:
            result['trial_limited'] = True
            result['message'] = "🎁 Trial: Basic scan only. Upgrade for deep scan & auto-fix features!"
            # Limit vulnerabilities shown
            if 'vulnerabilities' in result and len(result['vulnerabilities']) > 2:
                result['vulnerabilities'] = result['vulnerabilities'][:2]
        
        return result
        
    except Exception as e:
        logger.error(f"CyberOS AI Agent error: {str(e)}")
        return {
            "error": True,
            "message": "Security scan failed.",
            "details": str(e)
        }


# ==================== MEDIA OS AI AGENT ====================

async def media_ai_agent(video_title: str, video_description: str, target_audience: str, is_trial: bool = False) -> Dict[str, Any]:
    """
    MediaOS AI Agent - YouTube optimization and content strategy
    """
    try:
        prompt = f"""You are a YouTube optimization AI expert. Optimize video content for maximum reach.

VIDEO DETAILS:
- Title: {video_title}
- Description: {video_description}
- Target Audience: {target_audience}

Generate:
1. Optimized Title (SEO-friendly)
2. Optimized Description (with hashtags)
3. Tags (30 relevant tags)
4. Thumbnail Ideas (3 concepts)
5. Best Upload Time
6. Content Strategy Tips
7. Expected Engagement Metrics

Format as JSON:
{{
  "optimized_title": string,
  "optimized_description": string,
  "tags": [string],
  "thumbnail_concepts": [{{
    "concept": string,
    "visual_elements": [string],
    "text_overlay": string
  }}],
  "best_upload_time": string,
  "content_strategy": [string],
  "expected_metrics": {{
    "views_estimate": string,
    "engagement_rate": string
  }}
}}

Respond ONLY with valid JSON."""

        response = await client.chat.completions.create(
            model="gpt-4o-mini",
            messages=[{"role": "user", "content": prompt}],
            temperature=0.7,
            max_tokens=1500 if not is_trial else 400
        )
        
        result_text = response.choices[0].message.content
        
        try:
            result = json.loads(result_text)
        except:
            result = {
                "optimized_title": video_title,
                "analysis": result_text,
                "message": "YouTube optimization completed"
            }
        
        if is_trial:
            result['trial_limited'] = True
            result['message'] = "🎁 Trial: Basic optimization only. Upgrade for full automation & analytics!"
            # Limit tags
            if 'tags' in result and len(result['tags']) > 10:
                result['tags'] = result['tags'][:10]
        
        return result
        
    except Exception as e:
        logger.error(f"MediaOS AI Agent error: {str(e)}")
        return {
            "error": True,
            "message": "YouTube optimization failed.",
            "details": str(e)
        }


# ==================== VOICE OS AI AGENT ====================

async def voice_ai_agent(call_purpose: str, call_script_base: str, customer_info: Dict[str, Any], is_trial: bool = False) -> Dict[str, Any]:
    """
    VoiceOS AI Agent - AI calling script and IVR generation
    """
    try:
        prompt = f"""You are an AI voice system expert. Create professional call scripts and IVR flows.

CALL DETAILS:
- Purpose: {call_purpose}
- Base Script: {call_script_base}
- Customer Info: {json.dumps(customer_info)}

Generate:
1. Professional Call Script (with variations)
2. IVR Flow Structure
3. Response Handling (objections, questions)
4. Call-to-Action
5. Follow-up Strategy

Format as JSON:
{{
  "call_script": {{
    "opening": string,
    "main_pitch": string,
    "handling_objections": [{{
      "objection": string,
      "response": string
    }}],
    "closing": string,
    "cta": string
  }},
  "ivr_flow": [{{
    "step": number,
    "prompt": string,
    "options": [string],
    "next_actions": {{}}
  }}],
  "follow_up_strategy": string
}}

Respond ONLY with valid JSON."""

        response = await client.chat.completions.create(
            model="gpt-4o-mini",
            messages=[{"role": "user", "content": prompt}],
            temperature=0.7,
            max_tokens=1500 if not is_trial else 400
        )
        
        result_text = response.choices[0].message.content
        
        try:
            result = json.loads(result_text)
        except:
            result = {
                "call_script": {"opening": result_text},
                "message": "Call script generated"
            }
        
        if is_trial:
            result['trial_limited'] = True
            result['message'] = "🎁 Trial: 1 demo call only. Upgrade for unlimited AI calling!"
        
        return result
        
    except Exception as e:
        logger.error(f"VoiceOS AI Agent error: {str(e)}")
        return {
            "error": True,
            "message": "Voice script generation failed.",
            "details": str(e)
        }




# ==================== MEDIA OS - VIDEO CREATION AI AGENT ====================

async def media_video_creation_agent(video_script: str, video_style: str, video_length: str, target_audience: str, background_music: str, is_trial: bool = False) -> Dict[str, Any]:
    """
    MediaOS AI Agent - Complete video creation from script
    """
    try:
        prompt = f"""You are a professional video production AI. Create a complete video production plan from the given script.

VIDEO SCRIPT:
{video_script}

VIDEO REQUIREMENTS:
- Style: {video_style}
- Length: {video_length}
- Target Audience: {target_audience}
- Background Music: {background_music}

Create a comprehensive video production plan with:
1. Video Plan (overall structure, scenes, transitions)
2. Image Generation Prompts (describe 5-7 key images needed for the video)
3. Voiceover Script (optimized for AI voice, with pauses marked)
4. Video Timeline (scene-by-scene breakdown with timings)
5. Thumbnail Concept (eye-catching design)
6. Optimized Title (YouTube SEO-friendly)
7. Optimized Description (with hashtags and timestamps)
8. Tags (30 relevant tags)

Format as JSON:
{{
  "video_plan": string,
  "generated_images": [{{
    "scene_number": number,
    "image_prompt": string,
    "duration": string
  }}],
  "voiceover": {{
    "script": string,
    "tone": string,
    "pace": string
  }},
  "video_timeline": [{{
    "time": string,
    "scene": string,
    "visual": string,
    "audio": string
  }}],
  "thumbnail_concept": {{
    "main_text": string,
    "visual_elements": [string],
    "colors": [string]
  }},
  "optimized_title": string,
  "optimized_description": string,
  "tags": [string],
  "estimated_completion_time": string
}}

Respond ONLY with valid JSON."""

        response = await client.chat.completions.create(
            model="gpt-4o-mini",
            messages=[{"role": "user", "content": prompt}],
            temperature=0.8,
            max_tokens=2500 if not is_trial else 800
        )
        
        result_text = response.choices[0].message.content
        
        try:
            result = json.loads(result_text)
        except:
            result = {
                "video_plan": result_text,
                "message": "Video production plan created",
                "generated_images": [],
                "optimized_title": "Video Title",
                "optimized_description": result_text
            }
        
        if is_trial:
            result['trial_limited'] = True
            result['message'] = "🎁 Trial: Basic plan only. Upgrade for full video creation with rendering!"
            # Limit images
            if 'generated_images' in result and len(result['generated_images']) > 2:
                result['generated_images'] = result['generated_images'][:2]
        
        return result
        
    except Exception as e:
        logger.error(f"MediaOS Video Creation AI Agent error: {str(e)}")
        return {
            "error": True,
            "message": "Video creation plan failed. Please try again.",
            "details": str(e)
        }
