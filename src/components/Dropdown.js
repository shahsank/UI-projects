import React, {
  useEffect,
  useMemo,
  useLayoutEffect,
  useRef,
  useState,
} from 'react';
import { createPortal } from 'react-dom';
import './Dropdown.css';

const BUTTON_MENU_SPACING = 4;

function Menu({ buttonEl, setIsOpen, menuList, position, maxHeight }) {
  const menuRef = useRef();
  const [menuHeight, setMenuHeight] = useState(0);
  const [, setForceUpdate] = useState(0);

  useLayoutEffect(() => {
    const { height } = menuRef.current?.getBoundingClientRect();
    setMenuHeight(Math.max(height, maxHeight));
  }, []);

  function calculatePosition() {
    const windowHeight = window.innerHeight;
    const buttonElRect = buttonEl.getBoundingClientRect();
    const menuElRect = menuRef.current?.getBoundingClientRect();

    const withinWindow =
      buttonElRect.y + buttonElRect.height + menuHeight + BUTTON_MENU_SPACING <
      windowHeight;
    //   buttonElRect.x = buttonElRect.width + menuElRect.width
    console.log(
      menuElRect,
      menuElRect?.x + buttonElRect.width,
      menuElRect?.width,
      'menuElRect'
    );
    const coord = {
      top: withinWindow
        ? buttonEl.offsetTop + buttonEl.offsetHeight + BUTTON_MENU_SPACING
        : buttonEl.offsetTop - menuHeight - BUTTON_MENU_SPACING,
      left:
        position === 'start' ||
        buttonElRect.x + buttonElRect.width < menuElRect?.width
          ? buttonEl.offsetLeft
          : buttonEl.offsetLeft - buttonEl.offsetWidth,
    };

    return coord;
  }

  useEffect(() => {
    function updateMenuPosition() {
      setForceUpdate(count => count + 1);
    }

    function clickOutsideListener(event) {
      if (
        buttonEl.contains(event.target) ||
        menuRef.current == null ||
        menuRef.current?.contains(event.target)
      ) {
        return;
      }

      setIsOpen(false);
    }

    // Debounce the listener for better
    // scroll performance.
    // Should also listen for window resize events.
    window.addEventListener('scroll', updateMenuPosition);
    window.addEventListener('mousedown', clickOutsideListener);
    window.addEventListener('touchstart', clickOutsideListener);

    return () => {
      window.removeEventListener('scroll', updateMenuPosition);
      window.removeEventListener('mousedown', clickOutsideListener);
      window.removeEventListener('touchstart', clickOutsideListener);
    };
  }, []);

  const menuCoord = calculatePosition();

  return createPortal(
    <div
      ref={menuRef}
      className={['menu-list', position === 'end' && 'menu-list--end']
        .filter(Boolean)
        .join(' ')}
      role="menu"
      style={{
        top: menuCoord?.top,
        left: menuCoord?.left,
        maxHeight: maxHeight,
      }}
    >
      {menuList.map(item => (
        <div key={item.id}>{item.name}</div>
      ))}
    </div>,
    document.querySelector('body')
  );
}

function DropdownMenu({ menuList, position, maxHeight }) {
  const buttonRef = useRef();
  const [isOpen, setIsOpen] = useState(false);

  return (
    <>
      <button
        ref={buttonRef}
        onClick={() => {
          setIsOpen(!isOpen);
        }}
        style={{ marginLeft: '100px' }}
      >
        Actions
      </button>
      {isOpen && (
        <Menu
          buttonEl={buttonRef.current}
          setIsOpen={setIsOpen}
          menuList={menuList}
          position={position}
          maxHeight={maxHeight}
        />
      )}
    </>
  );
}

export default function App() {
  const menuList = React.useMemo(() => {
    return [
      { id: 'new', name: 'New File' },
      { id: 'save', name: 'Save' },
      { id: 'delete', name: 'Delete' },
      { id: 'edit', name: 'Edit' },
      { id: 'copy', name: 'Copy' },
      { id: 'paste', name: 'Paste' },
      { id: 'cut', name: 'Cut' },
      { id: 'undo', name: 'Undo' },
      { id: 'redo', name: 'Redo' },
      { id: 'selectAll', name: 'Select All' },
    ];
  }, []);
  return (
    <div className="app">
      <p>
        Lorem ipsum dolor sit amet, consectetur adipiscing elit, sed do eiusmod
        tempor incididunt ut labore et dolore magna aliqua. Ut enim ad minim
        veniam, quis nostrud exercitation ullamco laboris nisi ut aliquip ex ea
        commodo consequat.
      </p>
      <p>
        Lorem ipsum dolor sit amet, consectetur adipiscing elit, sed do eiusmod
        tempor incididunt ut labore et dolore magna aliqua. Ut enim ad minim
        veniam, quis nostrud exercitation ullamco laboris nisi ut aliquip ex ea
        commodo consequat.
      </p>
      <p>
        Lorem ipsum dolor sit amet, consectetur adipiscing elit, sed do eiusmod
        tempor incididunt ut labore et dolore magna aliqua. Ut enim ad minim
        veniam, quis nostrud exercitation ullamco laboris nisi ut aliquip ex ea
        commodo consequat.
      </p>
      <p>
        Lorem ipsum dolor sit amet, consectetur adipiscing elit, sed do eiusmod
        tempor incididunt ut labore et dolore magna aliqua. Ut enim ad minim
        veniam, quis nostrud exercitation ullamco laboris nisi ut aliquip ex ea
        commodo consequat.
      </p>
      <DropdownMenu position="end" menuList={menuList} maxHeight={100} />
      <p>
        Lorem ipsum dolor sit amet, consectetur adipiscing elit, sed do eiusmod
        tempor incididunt ut labore et dolore magna aliqua. Ut enim ad minim
        veniam, quis nostrud exercitation ullamco laboris nisi ut aliquip ex ea
        commodo consequat.
      </p>
      <p>
        Lorem ipsum dolor sit amet, consectetur adipiscing elit, sed do eiusmod
        tempor incididunt ut labore et dolore magna aliqua. Ut enim ad minim
        veniam, quis nostrud exercitation ullamco laboris nisi ut aliquip ex ea
        commodo consequat.
      </p>
      <p>
        Lorem ipsum dolor sit amet, consectetur adipiscing elit, sed do eiusmod
        tempor incididunt ut labore et dolore magna aliqua. Ut enim ad minim
        veniam, quis nostrud exercitation ullamco laboris nisi ut aliquip ex ea
        commodo consequat.
      </p>
      <p>
        Lorem ipsum dolor sit amet, consectetur adipiscing elit, sed do eiusmod
        tempor incididunt ut labore et dolore magna aliqua. Ut enim ad minim
        veniam, quis nostrud exercitation ullamco laboris nisi ut aliquip ex ea
        commodo consequat.
      </p>
      <p>
        Lorem ipsum dolor sit amet, consectetur adipiscing elit, sed do eiusmod
        tempor incididunt ut labore et dolore magna aliqua. Ut enim ad minim
        veniam, quis nostrud exercitation ullamco laboris nisi ut aliquip ex ea
        commodo consequat.
      </p>
      <p>
        Lorem ipsum dolor sit amet, consectetur adipiscing elit, sed do eiusmod
        tempor incididunt ut labore et dolore magna aliqua. Ut enim ad minim
        veniam, quis nostrud exercitation ullamco laboris nisi ut aliquip ex ea
        commodo consequat.
      </p>
    </div>
  );
}
