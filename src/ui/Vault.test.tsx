import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { Vault } from './Vault';

describe('Vault 原生模态 dialog', () => {
  const originalShowModal = HTMLDialogElement.prototype.showModal;
  const originalClose = HTMLDialogElement.prototype.close;

  beforeEach(() => {
    HTMLDialogElement.prototype.showModal = function showModal(this: HTMLDialogElement) {
      this.setAttribute('open', '');
    };
    HTMLDialogElement.prototype.close = function close(this: HTMLDialogElement) {
      this.removeAttribute('open');
      this.dispatchEvent(new Event('close'));
    };
  });

  afterEach(() => {
    cleanup();
    HTMLDialogElement.prototype.showModal = originalShowModal;
    HTMLDialogElement.prototype.close = originalClose;
  });

  it('以原生 <dialog> 打开，关联标题、可切换标签并在关闭时回调 onClose', () => {
    const onClose = vi.fn();
    render(<Vault onClose={onClose} />);

    const dialog = document.querySelector('dialog');
    expect(dialog).not.toBeNull();
    expect(dialog?.hasAttribute('open')).toBe(true);
    expect(dialog?.getAttribute('closedby')).toBe('any');

    const heading = screen.getByRole('heading', { level: 1, name: '幻局收藏柜' });
    expect(dialog?.getAttribute('aria-labelledby')).toBe(heading.id);

    // 切换到成就标签
    const achTab = screen.getByRole('tab', { name: /成就/ });
    fireEvent.click(achTab);
    expect(achTab.getAttribute('aria-selected')).toBe('true');

    // 点击关闭按钮触发 dialog.close() -> onClose
    fireEvent.click(screen.getByRole('button', { name: '关闭收藏柜' }));
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it('原生 showModal 不可用时回退到 open 属性，收藏柜仍然可见可关闭', () => {
    (HTMLDialogElement.prototype as unknown as { showModal?: typeof HTMLDialogElement.prototype.showModal }).showModal =
      undefined;
    const onClose = vi.fn();
    render(<Vault onClose={onClose} />);

    const dialog = document.querySelector('dialog');
    expect(dialog?.hasAttribute('open')).toBe(true);
    fireEvent.click(screen.getByRole('button', { name: '关闭收藏柜' }));
    expect(onClose).toHaveBeenCalledTimes(1);
  });
});
