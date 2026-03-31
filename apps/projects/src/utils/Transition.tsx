import React, { useContext, useEffect, useRef } from "react";
import { CSSTransition as ReactCSSTransition } from "react-transition-group";
import { createContext } from "react";

interface TransitionContextType {
  parent: {
    show?: boolean;
    isInitialRender?: boolean;
    appear?: boolean;
  };
}

const TransitionContext = createContext<TransitionContextType>({
  parent: {},
});

function useIsInitialRender() {
  const isInitialRender = useRef(true);
  useEffect(() => {
    isInitialRender.current = false;
  }, []);
  return isInitialRender.current;
}

interface CSSTransitionProps {
  show: boolean;
  enter?: string;
  enterStart?: string;
  enterEnd?: string;
  leave?: string;
  leaveStart?: string;
  leaveEnd?: string;
  appear?: boolean;
  unmountOnExit?: boolean;
  tag?: keyof JSX.IntrinsicElements;
  children: React.ReactNode;
}

function CSSTransition({
  show,
  enter = "",
  enterStart = "",
  enterEnd = "",
  leave = "",
  leaveStart = "",
  leaveEnd = "",
  appear,
  unmountOnExit,
  tag = "div",
  children,
  ...rest
}: CSSTransitionProps) {
  const enterClasses = enter.split(" ").filter((s) => s.length);
  const enterStartClasses = enterStart.split(" ").filter((s) => s.length);
  const enterEndClasses = enterEnd.split(" ").filter((s) => s.length);
  const leaveClasses = leave.split(" ").filter((s) => s.length);
  const leaveStartClasses = leaveStart.split(" ").filter((s) => s.length);
  const leaveEndClasses = leaveEnd.split(" ").filter((s) => s.length);
  const removeFromDom = unmountOnExit;

  function addClasses(node: HTMLElement, classes: string[]): void {
    if (classes.length) {
      node.classList.add(...classes);
    }
  }

  function removeClasses(node: HTMLElement, classes: string[]): void {
    if (classes.length) {
      node.classList.remove(...classes);
    }
  }

  const nodeRef = useRef<HTMLElement>(null);

  return (
    <ReactCSSTransition
      appear={appear}
      nodeRef={nodeRef}
      unmountOnExit={removeFromDom}
      in={show}
      addEndListener={(done: () => void) => {
        if (nodeRef.current) {
          nodeRef.current.addEventListener("transitionend", done, false);
        }
      }}
      onEnter={() => {
        if (!removeFromDom && nodeRef.current)
          nodeRef.current.style.display = "";
        addClasses(nodeRef.current!, enterClasses);
      }}
      onEntering={() => {
        addClasses(nodeRef.current!, enterStartClasses);
        setTimeout(() => {
          addClasses(nodeRef.current!, enterEndClasses);
          removeClasses(nodeRef.current!, enterStartClasses);
        }, 1);
      }}
      onEntered={() => {
        removeClasses(nodeRef.current!, enterEndClasses);
        removeClasses(nodeRef.current!, enterClasses);
      }}
      onExit={() => {
        addClasses(nodeRef.current!, leaveClasses);
      }}
      onExiting={() => {
        addClasses(nodeRef.current!, leaveStartClasses);
        setTimeout(() => {
          addClasses(nodeRef.current!, leaveEndClasses);
          removeClasses(nodeRef.current!, leaveStartClasses);
        }, 1);
      }}
      onExited={() => {
        removeClasses(nodeRef.current!, leaveEndClasses);
        removeClasses(nodeRef.current!, leaveClasses);
        if (!removeFromDom && nodeRef.current)
          nodeRef.current.style.display = "none";
      }}
    >
      {React.createElement(tag, {
        ref: nodeRef,
        ...rest,
        style: { display: !removeFromDom ? "none" : undefined },
        children,
      })}
    </ReactCSSTransition>
  );
}

interface TransitionProps extends Omit<CSSTransitionProps, "show"> {
  show?: boolean;
  appear?: boolean;
  className?: string;
}

function Transition({ show = true, appear = false, ...rest }: TransitionProps) {
  const { parent } = useContext(TransitionContext);
  const isInitialRender = useIsInitialRender();
  const isChild = show === undefined;

  if (isChild) {
    return (
      <CSSTransition
        appear={parent.appear || !parent.isInitialRender}
        show={parent.show ?? true}
        {...rest}
      />
    );
  }

  return (
    <TransitionContext.Provider
      value={{
        parent: {
          show,
          isInitialRender,
          appear,
        },
      }}
    >
      <CSSTransition appear={appear} show={show} {...rest} />
    </TransitionContext.Provider>
  );
}

export default Transition;
