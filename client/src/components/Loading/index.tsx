import styled, { keyframes } from "styled-components";

const Loading: React.FC<{ label?: string }> = ({ label = "Chargement…" }) => (
  <Container role="status">
    <Spinner viewBox="0 0 64 64" aria-hidden="true">
      <circle transform="translate(32,32)" r="26" />
    </Spinner>
    <span>{label}</span>
  </Container>
);

const rotate = keyframes`
  from {
    transform: rotate(0deg);
  }
  to {
    transform: rotate(360deg);
  }
`;

/* Crescent spinner: an open ring turning in the current text colour */
const Spinner = styled.svg`
  width: 28px;
  height: 28px;
  transform-origin: center;
  animation: ${rotate} 0.75s linear infinite;

  circle {
    fill: transparent;
    stroke: currentColor;
    stroke-width: 4px;
    stroke-dasharray: 128px;
    stroke-dashoffset: 82px;
  }

  @media (prefers-reduced-motion: reduce) {
    animation-duration: 2s;
  }
`;

const Container = styled.div`
  display: flex;
  flex: 1;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 12px;
  min-height: 200px;
  height: 100%;
  color: ${({ theme }) => theme.colors.text.light};
  font-size: ${({ theme }) => theme.size.small};
`;

export default Loading;
