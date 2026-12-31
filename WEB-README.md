# Browser viewer

Current release: **viewer 0.6.1**; release effect: **GTap 1.2.35**.

Use [README.md](README.md) for installation or
[the online user guide](https://vidarandersen.com/dmz/galaxyscopez/) for everyday use.
For the new `.pkg` installation, use **GS** in the menu bar to start/stop the
server and open the viewer. It starts automatically at login. Source checkouts
can still run `bash start.sh`. Open GTap’s address on a device on the same LAN.
The app and viewer open the online guide. The HTML guide is not included in the installer; source checkouts retain it for editing and local preview.

The host uses Node.js and a Node-API native analysis component, with the Resolve
OFX/Metal effect providing image data. Runtime browser dependencies are served
locally, not from a CDN. See [DEVELOPING.md](DEVELOPING.md) for tests/source builds.

Source / working-space tap: choose **Source / working-space RGB — no transform**
in GTap Input to measure raw float32 RGB at that node. RGB is unchanged; negative
and above-one values are retained. Weighted RGB and difference views use an
explicit fixed BT.709 analysis basis, without inferring project primaries or
transfer. Display targets are hidden and axes use raw float values.

The user guide includes a Lens Debaser teaser and optional tawk.to support chat,
loaded after the guide finishes loading. The guide remains readable offline.

Zoom (1×–4×) and Detail Level (Q1–Q4) are independent. Q controls underlying detail in all scope types; Smooth now applies to every plot using spatial, value-axis, circular-hue or soft-point filtering as appropriate. DoubleD always retains its aspect ratio. The expanded grids require GTap 1.2.25 and the updated host.

Parking assist (PAS) adds adjustable audible warnings for highlights, shadows and saturation to one selected scope slot. Scopez Quest suspends PAS. Settings files preserve PAS configuration and image-area selection. Enable PAS in Controls to start browser audio. Hue histogram presets include All colours, Near-neutral, Shadows and Highlights, with custom ranges and pixel-count or chroma-weighted readings; these controls require GTap 1.2.27 or later.

PAS local visual editors: waveform start/end handles and buffer arrows; neutral-drift concentric circles; middle-grey target/tolerance/approach bands. Signal/grading limit banks are independently saved. Explicit Fit limits action retains continuous-limit buffers; selected-area grey capture creates a custom target. Preview raster work runs only while PAS settings are open. No release yet.

### Native grading capability audition

Development Viewer 0.2.69 provides an experimental panel in the existing viewer at scopes.html?grading=1. The user runs scripts/start-grading-audition.command after stopping the ordinary GS server. This keeps a local native CDL adapter available for the audition. GTap supplies the existing image feedback. See [the audition instructions](docs/reverse-scopes/VIEWER-AUDITION.md). Live validation is pending.

Development audition: the optional grading panel now also includes a relative linear-exposure ribbon for a separately assigned `GScopez Exposure` node, with explicit Linear-processing confirmation. See `docs/reverse-scopes/VIEWER-AUDITION.md` for setup. HDR Global Exposure equivalence and iPad testing are pending.

Audition development sessions are managed with `node scripts/grading-session.mjs status|restart|reload-worker|stop`. Optional interface diagnostics can be enabled in the audition panel and read locally through `/api/grade-audition`. See the audition guide for details.

GPrime development audition also includes a relative X/Y Balance pad for an assigned `GScopez Balance` node with Gamma Linear. Its native Gain-wheel mapping is under user validation; see the audition guide.

Standalone development-only native Contrast panel audition: run `scripts/test-native-contrast.command`; see [manual test instructions](docs/reverse-scopes/NATIVE-CONTRAST-TEST.md). It targets the currently selected Resolve node through a separate loopback panel test, not the scripting binding. Native acceptance is pending user testing; no installer required.

Local GPrime audition now includes a relative Native Contrast ribbon with explicit node assignment and a selection-only confirmation test. See [the audition instructions](docs/reverse-scopes/VIEWER-AUDITION.md). First/next-node targeting still awaits user validation; Exposure and Balance retain their scripting paths. Stop the older standalone Contrast test before binding this mode.

### Manual Contrast Pivot verification audition
Select the intended Contrast node manually in Resolve’s clip-level graph. In the viewer’s Native grading audition, bind that node in Contrast mode, press **Verify selected Pivot 0.336**, then confirm that only this node uses that Pivot. The ribbon checks fresh Pivot feedback before sending adjustments. Selecting a node with another Pivot blocks adjustments; select the intended node and verify again. This test does not automatically select nodes, and matching Pivot alone is not a unique node ID.

Contrast targeting audition update: after initial manual Pivot verification and unique-Pivot confirmation, starting each ribbon drag attempts to select the first node and checks up to the full clip node count for Pivot0.336. A second fresh match is required before adjustments. Keep the clip graph active; navigation order is not visual left-to-right; targeting accuracy remains pending manual validation. If no match is found, no Contrast adjustment is sent.

Selection-only numeric panel audition: run `scripts/test-direct-node-selection.command`; see `docs/reverse-scopes/DIRECT-NODE-SELECTION-TEST.md`. It releases the worker’s panel port while keeping the web host running, then accepts explicit number requests and records which API-list node the user sees highlighted. Printer Lights must be off; clip graph active. No Contrast encoder control is exposed. Index equivalence is pending user validation.

Current Contrast ribbon targeting: after initial manual Pivot0.336 verification and confirmation (clip graph active; Printer Lights OFF), each drag directly selects the bound API node by numeric panel selection and verifies fresh Pivot before enabling adjustments. Full-node searching has been removed. Each adjustment retains the fresh Pivot gate. Refresh/rebind after host restart; direct numeric selection is user-validated for API nodes1and18 in the audition clip.

HSV Saturation audition: Settings → Native grading audition → HSV Saturation Gamma / Gain. Explicitly confirm HSV, S-only channels, Primaries wheels and Printer Lights off; bind the desired clip node. Two relative ribbons share one native session; native Gamma/Gain readback replaces estimated display values. See docs/reverse-scopes/HSV-SATURATION-AUDITION.md. Restore manually in Resolve during this audition; full GPrime undo is not yet implemented.

GPrime Settings: in the grading-enabled viewer, use GPrime · node assignments → Fetch nodes from current clip. Bind each role beneath its matching abstract control; Sat Gamma/Gain use one shared Saturation node assignment. The ordered preflight names required setup. Assignments drive the selectable GPrime combined scope, kept per current clip/worker session. Existing single-control tests remain under Debug · individual control auditions and retain their real arming gates. Metadata binding does not alter your grade or automatically arm those tests. In the GPrime scope, press Connect controls to use all assigned controls together.

GPrime combined interface is now scope type GPrime in the scope pulldown. Open `scopes.html?grading=1&layout=gprime&layoutmode=single`, assign the four nodes in Settings, follow preflight, then return to Scopes and Connect controls. Live Balance vectorscope, Exposure/Contrast and shared-node native HSV SatGamma/Gain ribbons are functional for user audition. GPrime undo, clip productivity shortcuts and selective Balance locking remain future work. See docs/reverse-scopes/GPRIME-COMBINED-SCOPE.md.

Vectorscope detail experiment: run `scripts/test-vector-detail.command` for isolated Q4/Q6/Q8/Q10 Metal measurements and fixtures, then open `/vector-detail-bench.html` on iPad for the separate renderer test. Production scope limits are unchanged; these tests do not measure actual Resolve playback. See `docs/vector-detail/PLAN.md` for the live-test prerequisites and reporting limits.

GPrime development0.2.70 adds bottom-row native Color-page clip navigation, Apply1/2Prior and Resolve Cinema Viewer toggle. These are user-triggered named-menu actions; macOS Accessibility/Automation permission for the GS host app may be required. Keep Resolve active with focus on the Color page (click in its interface) and select only the current clip for ApplyPrior. Existing bindings recover by unique previously assigned node labels; missing or ambiguous roles need assignment. Live menu behavior is awaiting user audition; whole-grade global undo remains unfinished.

GPrime productivity buttons now use the native command handler in the signed Galaxy Scopez app. Choose **GS → Enable Resolve controls…** and grant Galaxy Scopez the macOS app-control permission. The Terminal/System Events permission helper is retired. The app owns the managed host; its existing local control socket still supports development restarts and worker reloads.

Native GPrime controls (development0.2.71): the signed Galaxy Scopez app now executes the five productivity commands through public Accessibility APIs. Use GS → Enable Resolve controls… and grant permission to Galaxy Scopez. Terminal/System Events is no longer used for these buttons. The app owns the managed host; CLI control remains available. Development launch uses the editable host via --development-host; production uses bundled files and user-writable state outside the signed bundle. Actual Resolve button behavior is awaiting user validation; see docs/reverse-scopes/NATIVE-APP-CONTROLS-20261123.md for build, running-state and release prerequisites.

Clip Fullscreen is a native Resolve Cinema Viewer toggle. Its highlighted state is updated only after fresh post-command Resolve menu feedback confirms the change; uncertain feedback is shown as unconfirmed rather than an invented on/off state. GPrime messages appear inside its scope.

GPrime clip navigation recovers assignments where matching assigned nodes exist. Clips without those nodes need their own assignments; returning to the original clip restores its saved mappings. Transient connection errors do not imply missing assignments.

GPrime has an Undo button on each side of Clip Fullscreen, next to Apply 2 Prior and Apply 1 Prior. Both invoke Resolve’s Edit → Undo (⌘Z): they undo the latest Resolve action, including changes made in Resolve since Apply Prior. They are not separate histories. Bindings are refreshed after Undo.

GPrime hero parking: the strip beneath the shortcut buttons shows the current clip position and timecode. Hold still on the strip for one second to unlock scrubbing, then drag left or right. Release to lock it again. Movement stays within the current clip. Resolve must be on the Color page; grading-node assignments are not needed just to scrub. The strip uses Resolve scripting and has not yet passed the live iPad audition.

Multiple GPrime displays can connect simultaneously. There is no exclusive viewer ownership or takeover step. Commands run in order against Resolve’s current clip and shared grading assignments; refreshing another display does not interrupt an active drag.

GPrime Balance (development 0.3.1): use the top-left stacked-diamond button to switch to DoubleD; its circular-reticle icon switches back to the vectorscope. Both use the same assigned Balance node, sensitivity and undo. Drag vertically in the left diamond for blue/green, the right for red/green, or both with two fingers. The display choice is saved locally and switching does not change the grade. Refresh the viewer; no server restart or rebinding is needed.

Development 0.3.2 fits the GPrime DoubleD diamond outlines to the full Balance width between the display switch and undo outer edges, preserving their proportions.

Development 0.3.3 keeps bound GPrime controls visually steady during another control’s gesture. Both Balance views share the ribbon touch/selection/overscroll protections; actual iPad Safari fullscreen behavior remains subject to device testing.

Development0.3.4 adds an optional live waveform backdrop to GPrime. Toggle the line-chart icon beside Exposure, between undo and sensitivity. It is shown at25% opacity above the clip image and behind the controls, ignores touches, and saves its on/off state. It requests the waveform measurement only while needed. Refresh the viewer; no host restart or rebinding required.

Development0.3.5 fixes the live GPrime waveform backdrop freezing when incoming frames reuse the decoder’s count buffer. Refresh the viewer to load the fix.

Development0.3.6 claims GPrime ribbon/Balance touches from touchstart as well as touchmove, and records fullscreen exits for diagnosis. Actual Safari fullscreen stability awaits iPad testing. Hero scrub UI is50% transparent; hit area and hold timing are unchanged.

Development0.3.8 adds nominal0/1 reference lines to the waveform backdrop, positioned within its current measurement range.

Development0.3.9 makes waveform limit lines brighter and insets the trace/lines together so they no longer coincide with the outer scope frame.

Development0.3.15 detects HomeScreen web-app launch and uses the expanded layout without requesting browser fullscreen. Compact tablet header places status, Reload and Start/Stop at the right; listening is removed from Controls in this mode. Reload refreshes the interface. Regular Safari launch retains its fullscreen behavior. Close/reopen the web app once to pick up this update; subsequent updates can use Reload.

Development0.3.16 adds a one-second hold Reset beneath each GPrime Undo. A white80%fill shows progress. Reset only the selected parameter to neutral, preserving node processing settings and Contrast Pivot; Sat Gamma/Gain reset independently. Its Undo restores the pre-reset value. Native reset uses verified bound-node feedback and may take several updates. The development host was restarted to load this command; reload and reassign the four nodes for testing.

Development0.3.20 starts listening when you interact with GPrime and remembers explicit Start/Stop across Reload. Temporary disconnections do not replace the saved choice; Stop remains available in the header. Static refresh only, no rebinding.

Development0.3.25 prevents browser pinch/double-tap zoom on the HomeScreen header row while retaining normal button taps and Controls popup interaction. Reload the viewer to load it.

Release 0.4.0 uses the same supplied Home Screen icon as the app. Home Screen
launches use compact Reload/Start/Stop controls and retain listening intent.
GPrime adds DoubleD Balance, optional live waveform and hold-to-reset controls.
The native app offers Resolve shortcut permission during first-launch setup,
with Set Up Later and GS → Enable Resolve controls… for returning to setup.
All user-guide commands open the public online guide; no HTML guide is installed.

## Release 0.5.0 scopes / GTap 1.2.35

Release 0.5.0 includes:

- CIE Chromaticity (xy/u′v′), explicit input primaries/transfer and a direct setup button. Rec.709, P3-D65 and Rec.2020 inputs are supported; the target/comparison gamut is independent. CIE dataset attribution remains CC BY-SA 4.0.
- Waveform Y/CbCr/RGB mode buttons and independent RGB display channels; RGB/YRGB/YCbCr parades with a separate Color toggle. Mode buttons keep their positions and ignore repeated selection.
- Source-image colours in CbCr waveforms and all YCbCr parade channels. RGB channels retain their channel colours; Color off is monochrome. Encoded parade Y stays separate from a PQ waveform.
- Shared original-column footprint integration for waveform/parade display and snapshots, including both pooled columns at lower Q and sparse grids at higher Q. Measured counts are unchanged.
- A fixed-width DoubleD Horizontal/Vertical header toggle, equal-height scope-header buttons, and portrait Controls wrapping.
- Home Screen interaction starts every scope when listening is stopped; GPrime retains its existing auto-start. Diagnostic text is shown only with Debug enabled; scale/channel labels and setup/connection guidance remain visible.

Source trace colours are optional packed rgb8 bin means (about 1/255 component precision); source float32 measurements and uint32 populations are unchanged. Colour data is produced by a bounded Metal tile kernel and forwarded without source-image frames. Snapshot storage retains its own immutable colour/count planes. The current suite has 218 passing web tests; independent GPU/count/wire and shared-footprint fixtures are recorded locally. These checks are not measurements of Resolve playback or iPad refresh rate.

Install a changed GTap only after Resolve quits. Backend JavaScript changes need a managed host restart; static viewer changes need a browser reload. Viewer 0.6.0 includes GTap 1.2.35. Scope modes, individual controls and GPrime have been tested with Resolve and iPad Safari.

Development 0.4.9 adds exact optional Y histogram counts (analysis15/histY) and shared RGB/YRGB header modes for overlaid/separate histograms. GTap1.2.35 appends explicit BT.2100 PQ/HLG choices without shifting existing saved-project indices. HDR detection requires explicit BT.2020 primaries and transfer, never inferred from gamut or numeric magnitude. PQ/HLG axes are signal scales; HLG uses a configurable zero-black400–2000nit reference display and BT.2100 system gamma (default1000nit). Parade range is display-only; adjustable SDR/HDR references remain separate from PAS. Encoded samples and count precision are preserved.

Extents are local display envelopes from unsmoothed bins, independently remembered for Waveform/Parade/Vectorscopes and GPrime’s vector Balance. Column extrema retain occupied-bin endpoints; vector envelopes use720angular sectors (0.5degrees) and retain the farthest occupied-bin centre in each. This is an excursion envelope, not a claim of pixel-identical Resolve contour rendering. Main-vector Combine requests Low/Mid/High count planes and snapshots retain these. Banding investigation and high-Q research remain paused.

Development scope instances: up to sixteen ordinary scope copies can be displayed with independent title-bar modes, Color/Extents, zoom, A/B/C banks and local Settings (Gain, Brightness, Graticule, Smooth, Reset). Global Gain scales local values proportionally; Brightness adds percentage-point deltas; unclamped relative offsets are retained. Global Smooth sets every current scope and the default for new ones; local overrides remain available. Q stays global. GPrime, Scopez Quest and the synthesizer remain singletons. Settings files include instance preferences, but snapshot banks stay on the device.

The outer viewer manages layout, global controls, PAS and wake protection. Same-origin embedded renderers reuse the existing rendering engines. Compatible requests share validated count arrays by reference through bounded transport groups (at most four groups); they do not duplicate full-frame browser pixel transport. Different analysis settings use separate groups. The FPS readout averages the active renderers’ rates; payload rate counts shared network delivery once.

Scope title bars suppress native pinch/double-tap page zoom while retaining ordinary controls. Scope surfaces and title bars disable text selection, native dragging and copy/context menus; plot gestures retain their existing scope zoom behavior.

The individual scope Settings popup includes a 1×/2×/3×/4× cycling Zoom button synchronized with plot gestures. Each copy has its own zoom; Q remains global. Zoom uses the existing display transforms, without changing analysis resolution or counts.

Individual Settings omits the visible diagnostic heading, uses available width for a single row and wraps when needed. Waveform Y/RGB/CbCr display paths now apply Gain and Brightness consistently in GPU and software rendering, including monochrome RGB overlays.

Zoom above1×, whether chosen in local Settings or by gesture, displays the existing scope-header zoom/reset control. It reports total displayed magnification; Reset returns that scope to1× without changing neighbouring copies. The cube retains its Reset view action with the zoom value added while magnified.

The GPrime tab beside Scopes opens a fixed single-GPrime page using the existing grading surface and setup prompt. It cannot be removed/replaced/expanded there. Scopes layouts and mounted instances remain intact across tab changes, including modes, zoom and references; inactive scope streams are paused. Settings layout controls continue to edit Scopes. GPrime’s setup shortcut opens its node assignments. Settings begins with Settings Presets (active preset plus right-aligned canonical online guide link), then Layout; CIE follows DoubleD, and GPrime Debug Options follows the global Debug switch.

When GPrime is active, ordinary Scopes release analysis subscriptions and stop animation/reporting timers. Existing canvas/GPU buffers and snapshot memory remain cached for quick return; only GPrime requests its required analyses. Its waveform backdrop now shares corrected original-source column footprint rules with the regular waveform, eliminating the old empty-bin slicing path. A bounded reusable separable raster avoids a full-resolution summed-area allocation for the decorative overlay.

New/resumed subscriptions request a fresh initial analysis matched by producer/instance/source sequence, rather than cache revision (different analysis deliveries can describe the same captured frame). Continuous delivery still permits correctly labelled completed frames while the next is analysed. On return from GPrime, ordinary scopes hide stale live canvases with Updating… until accepted data arrives; layout, gesture views and snapshot references stay cached. GTap already retains its latest captured image for reanalysis of new requests while paused.

Contrast native feedback accepts the observed flags0/flags2 readback acknowledgements (including Clip Fullscreen), while still requiring the requested acknowledgement token followed by a fresh full Pivot snapshot. Wrong/nonfinite Pivot, missing snapshot and unrelated acknowledgements remain rejected; no cached-Pivot fallback or longer timeout was introduced. Both GPrime entry points use the same verifier.

Home Screen navigation remembers Scopes/GPrime/Settings across Reload in browser-local preferences, including the underlying plot page when Settings is selected. Embedded scope navigation and ordinary browser launches do not overwrite that preference.

GS → About Galaxy Scopes displays the same credits, signal-handling, placement and connection information as GTap’s About dialog. Its Project website button opens the canonical online guide. No local HTML guide is installed.

Release 0.6.0 provides general gamepad input from the native GS host (Apple GameController framework, background events enabled) and connected browser viewers (native Gamepad API). Settings → GPrime · Gamepad lists controllers with their locations and requires explicit source selection. Standard Xbox/PlayStation-style positions include both sticks/clicks and pressure-sensitive triggers; Stadia is a tested discovery device, not a special-case backend. Actual controller/OS support depends on what the native framework or browser exposes.

GS owns the selected input and runs the grading interpreter independently of browser rendering/focus. Exactly one source drives the existing serial GPrime worker; no automatic fallback. Mapping capture pauses the shared interpreter. Stale input (250ms), disconnect, malformed state or disabled mode ends the controller gesture and requires neutral before rearming. Profiles migrate from the first connected viewer and persist on the host (16 profiles maximum); mode starts off after host restart. Browser sources stop when hidden; native host input can continue with all viewers closed. Controller menus/view switches target the configuring viewer and are unavailable when no viewer is connected. Touch remains separate and backend gesture ownership prevents concurrent GPrime drags. Native clip actions retain target checks and main-Resolve-window menu dispatch. PAS haptics and Scopez Quest integration remain pending. Release 0.6.0 includes GTap 1.2.35.

Controller shortcuts retain their recorded combination until the main button is released, suppress base actions and wait for in-flight GPrime readiness. Changing the input owner cancels a waiting shortcut; errors remain visible briefly. Gamepad Settings follow the complete GPrime setup section; Control bindings start collapsed. Single GPrime layouts stretch the grading surface to fill available card height; mixed-scope caps and narrow portrait stacking remain.

Known limitation: an intermittent browser focus change with detached non-fullscreen Resolve Scopes remains unresolved; the latest user-operated capture did not reproduce it.

Release 0.6.1 connects Scopez Quest to the shared GPrime gamepad controls. Its header links to controller setup and shows selected-source status. Grading input starts the real Resolve feed when Quest is visible; hidden Quest does not resume listening. Stopping listening during a held adjustment stays stopped until the next gesture. Existing GPrime mappings and host/viewer selection apply.

GPrime node assignments and preflight are always mounted in Settings after Layout and before Gamepad settings, independent of the selected scope or first-opened tab.

Viewer 0.6.2 retains connected controller viewers while they are in the background and reconnects registrations when needed. Scopez Quest timers use minutes:seconds:milliseconds. Viewer 0.6.3 automatically requests Primaries Color Wheels and retries fresh feedback once if native Contrast or Saturation loses Primaries feedback. If recovery fails, grading stops without replaying an adjustment. Live recovery validation remains pending.

Development 0.6.4 adds live False Colors and FC² (Ratios) image scopes, plus an FC² background button beneath GPrime’s waveform button. GTap 1.2.36 supplies a bounded live float-derived image instead of a captured screenshot. False Colors shows signal-level bands with an IRE legend; FC² shows working-space stops from the assigned Contrast node’s Pivot. Put GTap before the display conversion for FC² and set the input transfer and primaries in Exposure image settings. Bind Contrast/Ratio once to capture and save its Pivot automatically; no confirmation dialog is required. FC² reads only that saved reference; bind again if you deliberately change Pivot. Without GPrime, select a standalone middle-gray reference (DWG/I by default) from the verified cheat-sheet presets. A Contrast binding without a captured Pivot blocks FC² rather than falling back. Timeline or unknown graph context blocks capture. FC² shows the working space and middle-gray Pivot reference. No ongoing node-selection polling is used. Native Contrast now retains the valid Pivot read at the start of a bound operation and stops if it changes during that operation. These changes remain under local validation.

Development 0.6.9 adds False Colors Creative Thermal as a separate scope with a continuous brightness palette and horizontal 0–100% legend. False Colors IRE and FC² remain separate, unchanged measurements. All three share the existing bounded live-image analysis; no second GTap feed is added. Thermal is styled from Blackmagic’s documented example, not claimed as pixel-identical output.

Development 0.6.11 moves missing FC² reference setup into the plot: Set pivot opens the main Settings tab at Contrast/Ratio binding or the standalone reference selector. The Input action also uses the main Settings tab. Setup no longer opens an embedded per-scope preferences page.

Development 0.6.12 keeps the captured Pivot with its Contrast binding in a bounded private host-side store. Exact clip/tree matches restore assignments and their saved reference after worker reconnects; FC² reference reads do not select nodes. References are not copied to other clips by label alone. The standalone FC² stop legend is horizontal above the image, with the input-space and middle-gray reference beneath its swatches.

Development 0.6.13 removes trace Settings from the three false-color image scopes. FC² uses Set Pivot in the title bar to open its bound Contrast or standalone reference settings; FC IRE and Creative Thermal retain Input for signal encoding. Static viewer refresh only.

Development 0.6.16 protects native socket replies against disconnected clients (SO_NOSIGPIPE), bounds fullscreen feedback to one short read, and rejects expired queued requests before Resolve work. The primary GS grading host monitors the helper’s private endpoint and relaunches an unexpectedly exited app in background/adopt-host mode, at most three times per minute. Intentional Quit removes the endpoint and stops GS; no shortcut is replayed. Adopted helpers can stop the existing managed host normally.

## Flexible scope layout
Scopes supports a dynamic grid with up to four rows and four columns (16 slots). Add Scope, equalize (=) and layout Undo (↶) are shown only on Scopes, with capacity/equality/history disabled states. Each scope keeps its real rendering engine and title-bar controls; choose type from the dropdown, hold the grip to swap, hold a shared divider/junction to snap-resize, or hold the rightmost×for one second to close. GPrime’s dedicated tab stays fixed. Four-slot presets migrate without discarding their layout; geometry and independent instance preferences are included in Settings Presets. Moving and undoing retained instances reuses their engines and IDs rather than recreating their zoom/reference state. Bound transport groups remain limited to four.

The layout host limits accelerated scope instances to four; touch AppleWebKit instances share one host-owned GPU context, while other browsers retain their existing context path; additional instances use the existing exact-count Canvas renderer. The dedicated GPrime page retains its rendering path. This bounds GPU resource use when filling the grid; sixteen-scope iPad frame rate has not been measured.

During held divider/junction resizing, the grid follows the pointer continuously and snaps on release. Snap guides show available stops. Embedded frame viewports remain fixed during the gesture and scale visually with their slots; their documents relayout once after release/cancellation. Gesture finalization is deferred beyond touch dispatch, and scope redraws resume sequentially to avoid a simultaneous allocation burst. Scope raster redraws pause meanwhile to avoid repeated canvas/GPU allocation while resizing. Incoming frames remain acknowledged.


Touch Apple WebKit, including iPad desktop identity, uses a managed color-only GPU framebuffer. Its browser-owned WebGL canvas remains1×1 through scope resizing; explicit RGBA8 targets are reused at the same size and released before replacement. Depth/stencil attachments are disabled. Presentation reads the GPU result into one reused row-flipped ImageData buffer; scope shaders and analysis precision are unchanged. Scope disposal explicitly releases targets, textures, programs and contexts. The temporary blanket iPad software restriction is removed; fallback remains available for GPU errors and instances beyond the four-context budget.

On touch AppleWebKit the viewer owns the scope GPU context/program. Each accelerated panel owns its input textures and explicit output target, and releases only those resources when closed; it must not destroy the shared program/context. Context restoration resets dependent panel GPU state. Internal GPU pixel/resume capture runs only when Debug is enabled.

Touch AppleWebKit output targets reserve bounded viewport/zoom capacity when initialized (screen-based edge, at least2048 and reserve cap3072, subject to hardware limits). Ordinary scope resizing changes the viewport/readback rectangle without reallocating GPU storage. Actual output dimensions and shader sampling remain unchanged; only the GPU allocation capacity differs. CPU readback buffers continue to match the displayed raster.

High-detail or smoothed vector/DoubleD traces on managed GPU targets use an exact-density R32F prepass. The existing bin-integration shader runs once per pixel; the final shader applies the original 7×7 kernel to the float density before gain/log/brightness. One root-owned float workspace is shared by panels and reserves output capacity. This preserves Q4 analysis data and avoids repeating bin integration for each smoothing tap. EXT_color_buffer_float capability is checked; the classic shader remains available without it.


## GTap 1.2.37 input declarations

GTap adds explicit Rec.709 Gamma 2.4 and Gamma 2.2 choices, alongside linear, sRGB, Rec.2020 and DWG inputs. Existing saved choice indices remain unchanged. Choose the declaration matching the image at GTap; selecting a declaration does not transform pixels. Legacy BT.709/BT.2020 choices leave transfer unspecified.

A cached `signal.colorimetry` declaration accompanies capture metadata. The viewer inherits complete input declarations for exposure and CIE calculations; incomplete legacy declarations retain manual setup. The RATS image audition defaults to inherited input and requires a manual transfer when GTap does not declare one. A browser refresh loads static viewer changes; the plugin requires installation with Resolve closed and a subsequent user relaunch.


## RATS (experimental) — 0.6.18

Add RATS from a scope’s title dropdown to compare High/Mid/Low image areas as linear-light ratios and stops. It inherits complete GTap input declarations and supports direct, combined and three-point calculations, several grouping/averaging methods, and locally averaged 5/10/20% exclusions. The approved defaults are Broad tonal areas, Mean linear light, High:Low and 61% overlay. Pinch/wheel zoom and pan keep the source and overlay aligned; Reset sits before Settings. Scope choices are saved per instance and in portable Settings Presets.

RATS remains experimental. It measures the image at GTap, not separate incident lights. A display transform changes the measured relationships; select the appropriate GTap placement and encoding for working-space or finished-image comparisons.

GS → Open Viewer(s) opens a non-modal address window with host status, address selection, Copy Address and Open Address. GTap retains its existing address controls.

## Touch and layout controls — 0.6.21

Coarse-pointer Controls and scope Settings ranges use 44px touch targets. Move grips follow the occupied scope count and are hidden for a single scope. Grid junction hit areas remain active while their indicators are hidden; a press reveals the indicator during the existing 600ms hold, with no second activation delay. Release or cancellation hides it. RATS Current ratio shares the legend row and font size. GPU rendering and the deployed online guide are unchanged.


## Cube resolution and local attenuation — 0.6.22

Cube resolution is independent of Q: 256³ is the default, with 128³ for lighter interaction and 512³/1024³ for detailed still inspection. Existing saved resolution choices remain valid. Per-cube header controls select resolution and optional75%/100% RGB/CMY amplitude markers; working-space inputs hide display markers.

GTap1.2.39 computes cube-only0–1 histograms with bounded Metal hash storage. The sender reads/sorts occupied bins and reports GPU versus total native time separately; other scope configurations retain their existing analysis paths. Exact sparse CPU fallback supports high resolutions without n³ allocations. The wire carries index/count pairs and remains bounded by source pixels.

Local Settings Gain reaches1/256×. The Brightness slider spans0–100%; zero hides traces while retaining reference guides. Global controls retain their existing slider ranges and relative adjustment behavior.
