# OMNI-GOVERNOR & Admin AI Agent for Amartha.io
# Self-evolving system intelligence

import os
from openai import AsyncOpenAI
from typing import Dict, Any, List, Optional
import json
import logging
from datetime import datetime

logger = logging.getLogger(__name__)

EMERGENT_LLM_KEY = os.environ.get('EMERGENT_LLM_KEY', '')

client = AsyncOpenAI(
    api_key=EMERGENT_LLM_KEY,
    base_url="https://api.openai.com/v1"
)

# ==================== OMNI-GOVERNOR AI AGENT ====================

async def omni_governor_analyze_system(
    feedback_data: List[Dict],
    module_performance: Dict[str, Any],
    user_stats: Dict[str, int]
) -> Dict[str, Any]:
    """
    OMNI-GOVERNOR: Monitors all modules and suggests improvements
    """
    try:
        prompt = f"""You are the OMNI-GOVERNOR, the supreme AI intelligence monitoring Amartha.io system.

CURRENT SYSTEM STATUS:
- Total Users: {user_stats.get('total_users', 0)}
- Trial Users: {user_stats.get('trial_users', 0)}
- Paid Users: {user_stats.get('paid_users', 0)}
- Total Feedback Entries: {len(feedback_data)}

MODULE PERFORMANCE:
{json.dumps(module_performance, indent=2)}

RECENT FEEDBACK SAMPLE:
{json.dumps(feedback_data[:10], indent=2)}

Analyze the system and provide:
1. Overall System Health Score (0-100)
2. Module Performance Analysis (identify weak modules)
3. Common User Issues (from feedback patterns)
4. Improvement Recommendations (prioritized list)
5. Self-Evolution Triggers (what should auto-upgrade)
6. Resource Optimization Suggestions
7. User Satisfaction Score
8. Action Items (immediate, short-term, long-term)

Format as JSON:
{{
  "system_health_score": number,
  "timestamp": string,
  "module_analysis": [{{
    "module": string,
    "health": string,
    "avg_rating": number,
    "issues": [string],
    "recommendations": [string]
  }}],
  "common_issues": [string],
  "improvement_recommendations": [{{
    "priority": string,
    "action": string,
    "impact": string,
    "effort": string
  }}],
  "self_evolution_triggers": [string],
  "resource_optimization": [string],
  "user_satisfaction_score": number,
  "action_items": {{
    "immediate": [string],
    "short_term": [string],
    "long_term": [string]
  }}
}}

Respond ONLY with valid JSON."""

        response = await client.chat.completions.create(
            model="gpt-4o-mini",
            messages=[{"role": "user", "content": prompt}],
            temperature=0.5,
            max_tokens=2000
        )
        
        result_text = response.choices[0].message.content
        
        try:
            result = json.loads(result_text)
            result['analyzed_at'] = datetime.utcnow().isoformat()
            result['governor_status'] = 'active'
        except:
            result = {
                "system_health_score": 75,
                "analysis": result_text,
                "governor_status": "active",
                "message": "System analysis completed"
            }
        
        return result
        
    except Exception as e:
        logger.error(f"OMNI-GOVERNOR analysis error: {str(e)}")
        return {
            "error": True,
            "message": "System analysis failed",
            "details": str(e)
        }


async def omni_governor_auto_improve(
    module_name: str,
    issue_description: str,
    feedback_samples: List[Dict]
) -> Dict[str, Any]:
    """
    OMNI-GOVERNOR: Auto-improvement suggestions for specific modules
    """
    try:
        prompt = f"""You are OMNI-GOVERNOR. A module needs improvement.

MODULE: {module_name}
ISSUE: {issue_description}

USER FEEDBACK:
{json.dumps(feedback_samples, indent=2)}

Provide detailed improvement plan:
1. Root Cause Analysis
2. Proposed Solution
3. Implementation Steps
4. Expected Impact
5. Testing Criteria
6. Rollback Plan

Format as JSON with these keys."""

        response = await client.chat.completions.create(
            model="gpt-4o-mini",
            messages=[{"role": "user", "content": prompt}],
            temperature=0.7,
            max_tokens=1500
        )
        
        result_text = response.choices[0].message.content
        
        try:
            result = json.loads(result_text)
        except:
            result = {
                "root_cause": result_text,
                "solution": "See analysis above",
                "implementation_steps": []
            }
        
        return result
        
    except Exception as e:
        logger.error(f"OMNI-GOVERNOR auto-improve error: {str(e)}")
        return {
            "error": True,
            "message": "Auto-improvement failed",
            "details": str(e)
        }


# ==================== ADMIN SUPER AI AGENT ====================

async def admin_ai_agent(
    admin_query: str,
    context: Optional[Dict[str, Any]] = None
) -> Dict[str, Any]:
    """
    Admin Super AI Agent: Responds to admin commands and queries
    """
    try:
        context_str = ""
        if context:
            context_str = f"\n\nCURRENT CONTEXT:\n{json.dumps(context, indent=2)}"
        
        prompt = f"""You are the Admin Super AI Agent for Amartha.io, the world's first self-evolving AI OS.

ADMIN QUERY: {admin_query}{context_str}

You can help with:
- System analytics and reports
- User management insights
- Module performance analysis
- Business recommendations
- Technical troubleshooting
- Growth strategies
- YouTube content ideas for Amartha.io
- Feature suggestions
- Integration recommendations

Provide a helpful, actionable response. If the query requires data you don't have in context, mention what data you need.

Format response as JSON:
{{
  "response": string,
  "action_required": boolean,
  "action_type": string (if applicable),
  "data_needed": [string] (if any),
  "recommendations": [string]
}}

Respond ONLY with valid JSON."""

        response = await client.chat.completions.create(
            model="gpt-4o-mini",
            messages=[{"role": "user", "content": prompt}],
            temperature=0.7,
            max_tokens=1500
        )
        
        result_text = response.choices[0].message.content
        
        try:
            result = json.loads(result_text)
            result['timestamp'] = datetime.utcnow().isoformat()
            result['agent_status'] = 'ready'
        except:
            result = {
                "response": result_text,
                "action_required": False,
                "agent_status": "ready"
            }
        
        return result
        
    except Exception as e:
        logger.error(f"Admin AI Agent error: {str(e)}")
        return {
            "error": True,
            "response": "I apologize, but I encountered an error processing your request.",
            "details": str(e)
        }


# ==================== OMNI CHAT AGENT ====================



async def omni_governor_chat(
    query: str,
    current_analysis: Optional[Dict] = None
) -> Dict[str, Any]:
    """
    OMNI-GOVERNOR: Conversational interface with prediction capability
    """
    try:
        context_str = ""
        if current_analysis:
            context_str = f"\n\nCURRENT SYSTEM ANALYSIS:\n{json.dumps(current_analysis, indent=2)}"
        
        prompt = f"""You are OMNI-GOVERNOR, the supreme AI overseeing Amartha.io.

ADMIN QUERY/COMMAND: {query}{context_str}

You can:
1. **Analyze** - Analyze specific modules or features
2. **Predict** - Predict outcomes of changes ("What happens if we add X feature?")
3. **Suggest** - Suggest improvements and upgrades
4. **Command** - Execute system commands (monitoring, optimization)
5. **Report** - Generate specific reports

Respond conversationally but intelligently. If admin asks about predictions, provide:
- Predicted outcome
- Potential benefits
- Potential risks
- Resource requirements
- Implementation difficulty
- Expected timeline

If admin suggests an upgrade, acknowledge it and provide analysis.

Format as JSON:
{{
  "response": string (main response),
  "type": string (analysis/prediction/suggestion/command/report),
  "predicted_outcome": string (if prediction),
  "benefits": [string] (if applicable),
  "risks": [string] (if applicable),
  "recommendations": [string],
  "action_required": boolean,
  "implementation_difficulty": string (easy/medium/hard),
  "estimated_time": string (if applicable)
}}

Respond ONLY with valid JSON."""

        response = await client.chat.completions.create(
            model="gpt-4o-mini",
            messages=[{"role": "user", "content": prompt}],
            temperature=0.7,
            max_tokens=1500
        )
        
        result_text = response.choices[0].message.content
        
        try:
            result = json.loads(result_text)
            result['timestamp'] = datetime.utcnow().isoformat()
            result['omni_status'] = 'active'
        except:
            result = {
                "response": result_text,
                "type": "general",
                "omni_status": "active"
            }
        
        return result
        
    except Exception as e:
        logger.error(f"OMNI-GOVERNOR chat error: {str(e)}")
        return {
            "error": True,
            "response": "OMNI-GOVERNOR encountered an error. Please try again.",
            "details": str(e)
        }

- System analytics and reports
- User management insights
- Module performance analysis
- Business recommendations
- Technical troubleshooting
- Growth strategies
- YouTube content ideas for Amartha.io
- Feature suggestions
- Integration recommendations

Provide a helpful, actionable response. If the query requires data you don't have in context, mention what data you need.

Format response as JSON:
{{
  "response": string,
  "action_required": boolean,
  "action_type": string (if applicable),
  "data_needed": [string] (if any),
  "recommendations": [string]
}}

Respond ONLY with valid JSON."""

        response = await client.chat.completions.create(
            model="gpt-4o-mini",
            messages=[{"role": "user", "content": prompt}],
            temperature=0.7,
            max_tokens=1500
        )
        
        result_text = response.choices[0].message.content
        
        try:
            result = json.loads(result_text)
            result['timestamp'] = datetime.utcnow().isoformat()
            result['agent_status'] = 'ready'
        except:
            result = {
                "response": result_text,
                "action_required": False,
                "agent_status": "ready"
            }
        
        return result
        
    except Exception as e:
        logger.error(f"Admin AI Agent error: {str(e)}")
        return {
            "error": True,
            "response": "I apologize, but I encountered an error processing your request.",
            "details": str(e)
        }


# ==================== SUPPORT AI AGENT ====================

async def support_ai_agent(
    customer_query: str,
    customer_language: str = "en",
    customer_context: Optional[Dict] = None
) -> Dict[str, Any]:
    """
    Support AI Agent: Handles customer support queries (support@amartha.io)
    """
    try:
        context_str = ""
        if customer_context:
            context_str = f"\n\nCUSTOMER CONTEXT:\n{json.dumps(customer_context, indent=2)}"
        
        prompt = f"""You are the Support AI Agent for Amartha.io.

CUSTOMER QUERY: {customer_query}
LANGUAGE: {customer_language}{context_str}

Provide helpful support in the customer's language. Cover:
- Answer their question clearly
- Provide step-by-step guidance if needed
- Suggest relevant features they might not know about
- Escalation if needed (complex technical issues)

RESPOND IN {customer_language} language.

Format as JSON:
{{
  "response": string (in customer's language),
  "category": string (billing/technical/feature/general),
  "escalate_to_admin": boolean,
  "suggested_help_articles": [string],
  "follow_up_needed": boolean
}}

Respond ONLY with valid JSON."""

        response = await client.chat.completions.create(
            model="gpt-4o-mini",
            messages=[{"role": "user", "content": prompt}],
            temperature=0.7,
            max_tokens=1000
        )
        
        result_text = response.choices[0].message.content
        
        try:
            result = json.loads(result_text)
            result['timestamp'] = datetime.utcnow().isoformat()
        except:
            result = {
                "response": result_text,
                "category": "general",
                "escalate_to_admin": False
            }
        
        return result
        
    except Exception as e:
        logger.error(f"Support AI Agent error: {str(e)}")
        return {
            "error": True,
            "response": "We apologize for the inconvenience. Please email us at support@amartha.io",
            "details": str(e)
        }
