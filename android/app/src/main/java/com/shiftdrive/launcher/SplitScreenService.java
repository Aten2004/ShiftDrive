package com.shiftdrive.launcher;

import android.accessibilityservice.AccessibilityService;
import android.os.Build;
import android.view.accessibility.AccessibilityEvent;

/**
 * Minimal AccessibilityService used only to trigger Android's native Split Screen action
 * when the user taps "Split Screen" from ShiftDrive on an Android 13 AI Box.
 */
public class SplitScreenService extends AccessibilityService {
    private static volatile SplitScreenService instance;

    public static boolean isRunning() {
        return instance != null;
    }

    public static boolean triggerSplitScreen() {
        SplitScreenService svc = instance;
        if (svc == null) {
            return false;
        }
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.N) {
            return svc.performGlobalAction(GLOBAL_ACTION_TOGGLE_SPLIT_SCREEN);
        }
        return false;
    }

    @Override
    protected void onServiceConnected() {
        super.onServiceConnected();
        instance = this;
    }

    @Override
    public void onAccessibilityEvent(AccessibilityEvent event) {
        // Not needed — service only performs user-initiated split-screen global action.
    }

    @Override
    public void onInterrupt() {
        // No-op
    }

    @Override
    public boolean onUnbind(android.content.Intent intent) {
        instance = null;
        return super.onUnbind(intent);
    }

    @Override
    public void onDestroy() {
        instance = null;
        super.onDestroy();
    }
}
