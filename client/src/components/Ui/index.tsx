import styled from "styled-components";
import Button from "../Layout/Button";

export const Section = styled.section`
  display: flex;
  flex-direction: column;
  gap: 12px;
  padding: 0 16px;
  margin-top: 20px;
`;

export const SectionTitle = styled.h2`
  font-size: ${({ theme }) => theme.size.normal};
  font-weight: ${({ theme }) => theme.weight.semiBold};
`;

export const Muted = styled.p`
  color: ${({ theme }) => theme.colors.text.light};
  font-size: ${({ theme }) => theme.size.small};
  line-height: 1.45;
`;

export const Panel = styled.div`
  display: flex;
  flex-direction: column;
  gap: 12px;
  padding: 16px;
  border-radius: ${({ theme }) => theme.radius};
  background: ${({ theme }) => theme.colors.layout.darkest};
  border: 1px solid ${({ theme }) => theme.colors.border};
`;

/** Horizontal progress bar; `over` turns it red (goal exceeded). */
export const Progress: React.FC<{
  value: number;
  max: number;
  over?: boolean;
  label: string;
}> = ({ value, max, over, label }) => {
  const percent = max > 0 ? Math.min(100, (value / max) * 100) : 0;
  return (
    <Track
      role="progressbar"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={max}
      aria-valuenow={value}
    >
      <Fill style={{ width: `${percent}%` }} $over={over} />
    </Track>
  );
};

const Track = styled.div`
  height: 8px;
  border-radius: 999px;
  background: rgba(0, 0, 0, 0.12);
  overflow: hidden;
`;

const Fill = styled.div<{ $over?: boolean }>`
  height: 100%;
  border-radius: 999px;
  background: ${({ $over }) => ($over ? "rgb(192, 40, 40)" : "rgba(0, 0, 0, 0.6)")};
  transition: width 0.4s ease;
`;

export const Tiles = styled.div`
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 10px;
`;

export const Tile: React.FC<{
  label: string;
  value: string;
  hint?: string;
}> = ({ label, value, hint }) => (
  <TileBox>
    <TileValue>{value}</TileValue>
    <TileLabel>{label}</TileLabel>
    {hint && <TileHint>{hint}</TileHint>}
  </TileBox>
);

const TileBox = styled(Panel)`
  gap: 4px;
  padding: 12px;
`;

const TileValue = styled.span`
  font-size: ${({ theme }) => theme.size.medium};
  font-weight: ${({ theme }) => theme.weight.bold};
`;

const TileLabel = styled.span`
  font-size: ${({ theme }) => theme.size.tiny};
  color: ${({ theme }) => theme.colors.text.light};
  line-height: 1.3;
`;

const TileHint = styled.span`
  font-size: ${({ theme }) => theme.size.tiny};
  font-weight: ${({ theme }) => theme.weight.semiBold};
  color: ${({ theme }) => theme.colors.accent.green};
`;

/** Error message with a retry button. */
export const ErrorState: React.FC<{
  message: string;
  onRetry?: () => void;
}> = ({ message, onRetry }) => (
  <Panel role="alert">
    <Muted>{message}</Muted>
    {onRetry && (
      <Button type="button" outline onClick={onRetry}>
        Réessayer
      </Button>
    )}
  </Panel>
);
