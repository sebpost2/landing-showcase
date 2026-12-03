"use client";

import { Component, type ReactNode } from "react";

// The 3D scene is decoration. If it fails (chunk load error, or an error
// thrown inside the scene, which <Canvas> rethrows into the surrounding
// tree), render nothing instead of letting the error take down the page.
export class SceneBoundary extends Component<
  { children: ReactNode },
  { failed: boolean }
> {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  render() {
    return this.state.failed ? null : this.props.children;
  }
}
