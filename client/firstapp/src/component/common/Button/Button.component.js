import React from "react";


export const Button = (props) => {
    const enabledLabel = props.enabledLabel || "Submit"
    const disabledLabel = props.disabledLabel || "Submitting"
    const isSubmitting = Boolean(props.isSubmitting)
    const isValidForm = props.isValidForm !== false
    const disabled = isSubmitting || !isValidForm || Boolean(props.disabled)

    return (
        <button
            type={props.type || "submit"}
            className={props.className || "mt-2 btn btn-primary"}
            onClick={props.onClick}
            disabled={disabled}
        >
            {isSubmitting ? disabledLabel : enabledLabel}
        </button>
    );
}

