import React from "react";
import styles from "@/styles/Toolbar.module.css";
import { Award } from 'react-feather';

const FeedbackSummary = ({
  feedbackText: feedbackText,
  onShowSummary: onShowSummary,
  showSummary: showSummary,
}) => {
  function handleFeedbackClick() {
    if (onShowSummary) onShowSummary();
    console.log("Feedback summary button clicked");
  }

  return (
    <div>
      {!showSummary && (
        <div className={styles.ToolbarButton} onClick={handleFeedbackClick}>
          <div style={{ lineHeight: 1, display: "flex" }}>
            <Award size={22} />
          </div>
        </div>
      )}
      {showSummary && (
        <div
          style={{
            border: "2px solid #4caf50",
            borderRadius: "8px",
            margin: "2em",
            padding: "1.5em",
            background: "#f9fff9",
            whiteSpace: "pre-line",
          }}
        >
          <h2 style={{ display: "flex", alignItems: "center" }}>
            <Award style={{ marginRight: "0.5em" }} size={24} />
            Interview Summary Feedback
          </h2>
          <p>{feedbackText}</p>
        </div>  
        )}
    </div>
  );
};

export default FeedbackSummary;
