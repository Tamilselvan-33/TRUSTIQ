import os
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import List, Dict, Optional

app = FastAPI(
    title="TrustIQ Credit Intelligence AI Engine",
    description="Explainable AI scoring & invoice fraud detection for MSMEs",
    version="1.0.0"
)

# Enable CORS for communication
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

class FinancialMetrics(BaseModel):
    gst_compliance: float  # 0.0 to 1.0 (on-time filing ratio)
    invoice_paid_ratio: float  # 0.0 to 1.0 (paid vs unpaid invoices)
    average_payment_delay: float  # average days customers delay payments
    revenue_stability_index: float  # 0.0 to 1.0 (turnover volatility; high is stable)
    supplier_settlement_speed: float  # average days to pay suppliers
    circular_invoice_score: float  # 0.0 to 1.0 (circular billing loop detection)

class SimulationRequest(BaseModel):
    current_metrics: FinancialMetrics
    revenue_growth_pct: float  # e.g., 15.0
    payment_speedup_pct: float  # e.g., 20.0
    supplier_discipline_pct: float  # e.g., 10.0

@app.get("/")
def read_root():
    return {"status": "online", "service": "TrustIQ AI Engine"}

@app.post("/ai/v1/analyze")
def analyze_financials(metrics: FinancialMetrics):
    try:
        # 1. Base Score calculation (simulate XGBoost/Scikit-learn features weights)
        # Scale: 0 to 1000
        # GST compliance weight: 25% (250 pts)
        # Invoice Paid Ratio weight: 20% (200 pts)
        # Revenue stability: 20% (200 pts)
        # Payment delays penalty: -150 pts max
        # Supplier delays penalty: -100 pts max
        # Circular Loop/Fraud penalty: -100 pts max
        
        base_score = 400.0  # Baseline
        
        gst_contrib = metrics.gst_compliance * 250.0
        invoice_contrib = metrics.invoice_paid_ratio * 200.0
        stability_contrib = metrics.revenue_stability_index * 200.0
        
        # Penalities (higher values of delays and loops cause larger deductions)
        payment_penalty = min(metrics.average_payment_delay / 60.0, 1.0) * 150.0
        supplier_penalty = min(metrics.supplier_settlement_speed / 60.0, 1.0) * 100.0
        fraud_penalty = metrics.circular_invoice_score * 100.0
        
        calculated_score = base_score + gst_contrib + invoice_contrib + stability_contrib - payment_penalty - supplier_penalty - fraud_penalty
        score = int(max(min(calculated_score, 1000), 100))
        
        # 2. Risk Classification
        if score >= 850:
            risk_category = "VERY LOW"
        elif score >= 720:
            risk_category = "LOW"
        elif score >= 550:
            risk_category = "MEDIUM"
        elif score >= 350:
            risk_category = "HIGH"
        else:
            risk_category = "CRITICAL"
            
        # 3. Explainability Model (SHAP equivalents)
        # Let's isolate local feature contributions
        contributing_factors = []
        risk_factors = []
        
        # GST compliance analysis
        if metrics.gst_compliance >= 0.90:
            contributing_factors.append(f"Highly consistent GST compliance: {int(metrics.gst_compliance * 100)}% on-time (+{int(gst_contrib)} pts)")
        elif metrics.gst_compliance < 0.70:
            risk_factors.append(f"Inconsistent GST filings: only {int(metrics.gst_compliance * 100)}% filed on-time (-{int(250 - gst_contrib)} pts)")
            
        # Invoice collection efficiency
        if metrics.invoice_paid_ratio >= 0.85:
            contributing_factors.append(f"Strong collection efficiency: {int(metrics.invoice_paid_ratio * 100)}% of invoices settled (+{int(invoice_contrib)} pts)")
        elif metrics.invoice_paid_ratio < 0.60:
            risk_factors.append(f"High volume of outstanding/unpaid invoices (-{int(200 - invoice_contrib)} pts)")
            
        # Revenue stability
        if metrics.revenue_stability_index >= 0.80:
            contributing_factors.append(f"Highly stable monthly revenue cycles (+{int(stability_contrib)} pts)")
        elif metrics.revenue_stability_index < 0.50:
            risk_factors.append("Volatile monthly revenue pattern (higher credit risk)")
            
        # Payment delays
        if metrics.average_payment_delay > 20.0:
            risk_factors.append(f"Delayed customer invoice payments: average {int(metrics.average_payment_delay)} days delay (-{int(payment_penalty)} pts)")
        else:
            contributing_factors.append("Fast customer invoice payments recovery")
            
        # Supplier settlements
        if metrics.supplier_settlement_speed > 25.0:
            risk_factors.append(f"Delayed payments to suppliers: average {int(metrics.supplier_settlement_speed)} days (-{int(supplier_penalty)} pts)")
        else:
            contributing_factors.append("Disciplined supplier payout behavior")
            
        # Circular Loop / Fraud detection
        if metrics.circular_invoice_score > 0.40:
            risk_factors.append(f"Flagged for transaction looping behavior: {int(metrics.circular_invoice_score * 100)}% anomaly rating (-{int(fraud_penalty)} pts)")
        
        # 4. Loan Recommendation Logic
        # Calculate interest rates and eligible amounts
        eligible_amount = 0
        suggested_rate = 18.0
        approval_probability = 0.0
        
        if score >= 850:
            eligible_amount = 3500000  # ₹35L
            suggested_rate = 9.5
            approval_probability = 95.0
        elif score >= 720:
            eligible_amount = 2000000  # ₹20L
            suggested_rate = 11.5
            approval_probability = 85.0
        elif score >= 550:
            eligible_amount = 1000000  # ₹10L
            suggested_rate = 14.0
            approval_probability = 60.0
        elif score >= 350:
            eligible_amount = 300000   # ₹3L
            suggested_rate = 16.5
            approval_probability = 35.0
        else:
            eligible_amount = 0
            suggested_rate = 22.0
            approval_probability = 5.0
            
        # Fraud probability calculations
        fraud_probability = round(
            (metrics.circular_invoice_score * 0.7) + 
            (0.15 if metrics.average_payment_delay > 45 else 0.0) + 
            (0.15 if metrics.gst_compliance < 0.5 else 0.0), 
            2
        )
        
        # Format response
        return {
            "score": score,
            "riskCategory": risk_category,
            "scoreBreakdown": {
                "gstCompliance": int(gst_contrib),
                "invoiceConsistency": int(invoice_contrib),
                "transactionBehavior": int(stability_contrib),
                "paymentDiscipline": int(250 - payment_penalty - supplier_penalty)
            },
            "contributingFactors": contributing_factors,
            "riskFactors": risk_factors,
            "loanRecommendation": {
                "eligibleAmount": eligible_amount,
                "suggestedInterestRate": suggested_rate,
                "approvalProbability": approval_probability,
                "riskCategory": risk_category
            },
            "fraudDetection": {
                "probability": fraud_probability,
                "riskLevel": "HIGH" if fraud_probability > 0.6 else "MEDIUM" if fraud_probability > 0.3 else "LOW",
                "explanation": "Circular invoice matching system flagged high volume of counterparty loop transactions" if metrics.circular_invoice_score > 0.4 else "Transaction patterns appear standard with no cyclical loops"
            }
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.post("/ai/v1/simulate")
def simulate_credit(req: SimulationRequest):
    try:
        # Adjust features based on simulation parameters
        simulated_metrics = FinancialMetrics(
            gst_compliance=min(req.current_metrics.gst_compliance * (1 + req.supplier_discipline_pct / 100.0), 1.0),
            invoice_paid_ratio=min(req.current_metrics.invoice_paid_ratio * (1 + req.revenue_growth_pct / 100.0), 1.0),
            average_payment_delay=max(req.current_metrics.average_payment_delay * (1 - req.payment_speedup_pct / 100.0), 0.0),
            revenue_stability_index=min(req.current_metrics.revenue_stability_index * (1 + req.revenue_growth_pct / 200.0), 1.0),
            supplier_settlement_speed=max(req.current_metrics.supplier_settlement_speed * (1 - req.supplier_discipline_pct / 100.0), 0.0),
            circular_invoice_score=req.current_metrics.circular_invoice_score
        )
        
        # Calculate current score
        current_res = analyze_financials(req.current_metrics)
        simulated_res = analyze_financials(simulated_metrics)
        
        diff = simulated_res["score"] - current_res["score"]
        
        # Expected loan impact summary text
        loan_diff = simulated_res["loanRecommendation"]["eligibleAmount"] - current_res["loanRecommendation"]["eligibleAmount"]
        rate_diff = current_res["loanRecommendation"]["suggestedInterestRate"] - simulated_res["loanRecommendation"]["suggestedInterestRate"]
        
        if loan_diff > 0:
            impact_text = f"Eligible loan amount increases by ₹{loan_diff:,} and interest rate drops by {rate_diff:.2f}%."
        elif rate_diff > 0:
            impact_text = f"Interest rate drops by {rate_diff:.2f}%."
        else:
            impact_text = "Minor score boost, keep improving indicators to lock in lower interest rates."
            
        return {
            "currentScore": current_res["score"],
            "predictedScore": simulated_res["score"],
            "difference": diff,
            "expectedLoanImpact": impact_text,
            "simulatedBreakdown": simulated_res["scoreBreakdown"]
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
