import { useCallback, useEffect, useState } from "react";
import { englishAgentService } from "../services/englishAgent.service";
import type {
  EnglishAgentOption,
  EnglishAgentOptionsFieldKey,
  EnglishAgentWizardStep,
} from "../types/englishAgent.types";

interface UseGetChoicesConfigProps {
  setStepIndex: (index: number) => void;
  setSelections: (selections: Record<string, string>) => void;
  setSubmitError: (error: string | null) => void;
  enterDirectionRef: React.RefObject<"next" | "prev">;
  firstEnter: React.RefObject<boolean>;
}

export const useGetChoicesConfig = ({
  setStepIndex,
  setSelections,
  setSubmitError,
  enterDirectionRef,
  firstEnter,
}: UseGetChoicesConfigProps) => {
 
  const [loadState, setLoadState] = useState<"loading" | "error" | "ready">(
    "loading",
  );

  const [steps, setSteps] = useState<EnglishAgentWizardStep[]>([]);

  const fetchOptions = useCallback(async () => {
    setLoadState("loading");
    const res = await englishAgentService.getOptions();

    if (!res.state) {
      setLoadState("error");
      return;
    }

    const built: EnglishAgentWizardStep[] = (
      Object.entries(res.data) as [EnglishAgentOptionsFieldKey, EnglishAgentOption][]
    ).map(([fieldKey, option]) => ({
      id: fieldKey,
      fieldKey,
      title: option.subtitle,
      choices: option.choices,
    }));

    if (built.length === 0) {
      setLoadState("error");
      return;
    }
    
    setSteps(built);
    setStepIndex(0);
    setSelections({});
    setSubmitError(null);
    enterDirectionRef.current = "next";
    firstEnter.current = true;
    setLoadState("ready");
  }, []);

  useEffect(() => {
    void fetchOptions();
  }, [fetchOptions]);

  return { loadState, steps };
};
