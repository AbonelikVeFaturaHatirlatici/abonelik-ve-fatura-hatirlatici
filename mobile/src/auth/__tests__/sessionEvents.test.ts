import { sessionEvents } from '../sessionEvents';

describe('sessionEvents', () => {
  it('emitUnauthorized tüm dinleyicileri çağırır', () => {
    const first = jest.fn();
    const second = jest.fn();
    const offFirst = sessionEvents.onUnauthorized(first);
    const offSecond = sessionEvents.onUnauthorized(second);

    sessionEvents.emitUnauthorized();

    expect(first).toHaveBeenCalledTimes(1);
    expect(second).toHaveBeenCalledTimes(1);
    offFirst();
    offSecond();
  });

  it('kaldırma fonksiyonundan sonra dinleyici çağrılmaz', () => {
    const listener = jest.fn();
    const off = sessionEvents.onUnauthorized(listener);

    off();
    sessionEvents.emitUnauthorized();

    expect(listener).not.toHaveBeenCalled();
  });

  it('aynı dinleyici iki kez eklense de bir kez çağrılır', () => {
    const listener = jest.fn();
    const off = sessionEvents.onUnauthorized(listener);
    sessionEvents.onUnauthorized(listener);

    sessionEvents.emitUnauthorized();

    expect(listener).toHaveBeenCalledTimes(1);
    off();
  });

  it('dinleyici yokken emitUnauthorized hata vermez', () => {
    expect(() => sessionEvents.emitUnauthorized()).not.toThrow();
  });
});
