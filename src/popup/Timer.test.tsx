import '@testing-library/jest-dom';
import { act, render } from '@testing-library/react';
import React from 'react';
import { Timer } from './Timer';

jest.useFakeTimers();

describe('Timer', () => {
  it('should start from initialSeconds and increment every second when running', () => {
    const onTick = jest.fn();
    const { getByText } = render(
      <Timer isRunning={true} initialSeconds={5} onTick={onTick} />
    );
    expect(getByText('00:05')).toBeInTheDocument();
    act(() => {
      jest.advanceTimersByTime(1000);
    });
    expect(getByText('00:06')).toBeInTheDocument();
    expect(onTick).toHaveBeenCalledWith(6);
    act(() => {
      jest.advanceTimersByTime(2000);
    });
    expect(getByText('00:08')).toBeInTheDocument();
    expect(onTick).toHaveBeenCalledWith(7);
    expect(onTick).toHaveBeenCalledWith(8);
  });

  it('should pause when isRunning is set to false', () => {
    const { getByText, rerender } = render(
      <Timer isRunning={true} initialSeconds={0} />
    );
    act(() => {
      jest.advanceTimersByTime(2000);
    });
    expect(getByText('00:02')).toBeInTheDocument();
    rerender(<Timer isRunning={false} initialSeconds={2} />);
    act(() => {
      jest.advanceTimersByTime(2000);
    });
    expect(getByText('00:02')).toBeInTheDocument();
  });

  it('should reset to initialSeconds when initialSeconds changes', () => {
    const { getByText, rerender } = render(
      <Timer isRunning={true} initialSeconds={10} />
    );
    act(() => {
      jest.advanceTimersByTime(2000);
    });
    expect(getByText('00:12')).toBeInTheDocument();
    rerender(<Timer isRunning={true} initialSeconds={3} />);
    expect(getByText('00:03')).toBeInTheDocument();
  });
});
