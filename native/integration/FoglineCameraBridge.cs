using Godot;
using System;
using Godot.Collections;

/// <summary>Optional presentation bridge for the future Godot .NET simulation.
/// Source only; not compiled in the standard-engine test environment.
/// Pass only authorized player-view data, never the truth model.
/// </summary>
public partial class FoglineCameraBridge : Node
{
    [Export] public NodePath CameraUiPath { get; set; } = new NodePath("../FoglineCameraUI");
    private Node? _ui;
    private Action<string, string>? _authority;
    public event Action<int>? CameraChanged;
    public event Action<Godot.Collections.Array>? PauseCausesChanged;

    public override void _Ready()
    {
        _ui = GetNode<Node>(CameraUiPath);
        _ui.Connect("order_requested", Callable.From<string, string>(RouteIntent));
        _ui.Connect("camera_changed", Callable.From<int>(level => CameraChanged?.Invoke(level)));
        _ui.Connect("pause_changed", Callable.From<Godot.Collections.Array>(reasons => PauseCausesChanged?.Invoke(reasons)));
        _ui.Call("set_order_bridge_available", false);
    }

    public void BindAuthority(Action<string, string> submitIntent)
    {
        _authority = submitIntent ?? throw new ArgumentNullException(nameof(submitIntent));
        _ui?.Call("set_order_bridge_available", true);
    }

    public void UnbindAuthority()
    {
        _authority = null;
        _ui?.Call("set_order_bridge_available", false);
    }

    private void RouteIntent(string trackId, string verb)
    {
        // This is a request only; the simulation validates role, information,
        // capability, resource constraints, and all other game rules.
        _authority?.Invoke(trackId, verb);
    }

    public void PublishPublicTracks(Godot.Collections.Array tracks)
        => _ui?.Call("set_public_tracks", tracks);

    public void SetUnitFocus(string unitId, Vector3 position)
        => _ui?.Call("set_unit_focus", unitId, position);

    public void SetPause(string cause, bool enabled)
        => _ui?.Call("set_pause", cause, enabled);

    public void SetCamera(int level)
        => _ui?.Call("apply_camera", level, false);
}
