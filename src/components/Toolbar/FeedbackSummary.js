import React from "react";
import styles from "@/styles/Toolbar.module.css";
import { Award } from 'react-feather';

const FeedbackSummary = ({
  setSummaryOpen,
  onGenerate,
  rerender,
  setRerender,
}) => {
  function handleFeedbackClick() {
    onGenerate();
    setSummaryOpen(true);
    setRerender(rerender + 1);
  }

  return (
    <div className={styles.ToolbarButton} onClick={handleFeedbackClick}>
      <div style={{ lineHeight: 1, display: "flex" }}>
        <Award size={22} />
      </div>
    </div>
  );
};

export default FeedbackSummary;
