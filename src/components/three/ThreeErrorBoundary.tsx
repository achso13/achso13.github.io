import { Component, type ReactNode } from 'react';
import FallbackCoreBackdrop from './FallbackCoreBackdrop';

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
}

export default class ThreeErrorBoundary extends Component<Props, State> {
  state: State = { hasError: false };

  static getDerivedStateFromError(): State {
    return { hasError: true };
  }

  render() {
    if (this.state.hasError) {
      return <FallbackCoreBackdrop />;
    }
    return this.props.children;
  }
}
