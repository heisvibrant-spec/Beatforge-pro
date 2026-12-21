// ════════════════════════════════════════════════════════
// INIT
// ════════════════════════════════════════════════════════
buildRack();
buildSeqGrid();
buildBrowser();
buildPatList();
buildMixer();
buildFXChain(CHANNELS.length); // master fx
buildPRKeys();
drawPR();
buildPlaylist();
buildMasterSection();
buildAutoList();
drawAutoCanvas();
buildProjInfo();
buildSynthQ();
openSynthEd(0);
animSpec();
animMeters();
setTimeout(()=>{drawEQ();drawComp();},120);
