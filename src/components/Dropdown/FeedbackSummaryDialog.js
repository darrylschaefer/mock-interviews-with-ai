import React, { useState } from "react";
import * as Dialog from "@radix-ui/react-dialog";
import { Cross2Icon } from "@radix-ui/react-icons";
import dialogStyles from "@/styles/Dialog.module.css";

const FeedbackSummaryDialog = ({
    feedbackSummaryText,
    summaryOpen,
    setSummaryOpen,
    loading,
    onGenerate,
}) => {
    const handleClose = () => setSummaryOpen(false);

    return (
        <Dialog.Root open={summaryOpen}>
            <Dialog.Portal>
                <Dialog.Overlay className={dialogStyles.DialogOverlay}/>
                <Dialog.Content className={dialogStyles.DialogContent}>
                    <Dialog.Title className={dialogStyles.DialogTitle}>
                        Interview Summary Feedback
                    </Dialog.Title>
                    <Dialog.Description className={dialogStyles.DialogDescription}>
                        Review the summary of your interview strengths, weakness and suggestions.
                    </Dialog.Description>

                    <fieldset className={dialogStyles.Fieldset} style={{ minHeight: 120 }}>
                        <textarea
                            readOnly
                            className={dialogStyles.Input}
                            value={loading ? "Loading summary..." : feedbackSummaryText}
                            style={{ resize: "none" }}
                        />
                    </fieldset>

                    <div style={{ display: "flex", marginTop: 25, justifyContent: "flex-end"}}>
                        <Dialog.Close asChild>
                            <button className={dialogStyles.button} onClick={handleClose}>
                                Close
                            </button>
                        </Dialog.Close>
                    </div>

                    <Dialog.Close asChild>
                        <button className={dialogStyles.IconButton} aria-label="Close" onClick={handleClose}>
                            <Cross2Icon />
                        </button>
                    </Dialog.Close>
                </Dialog.Content>
            </Dialog.Portal>
        </Dialog.Root>
    );
};

export default FeedbackSummaryDialog;