"""Exercise the shipping Swift socket writer with isolated socket pairs, never Resolve."""
from pathlib import Path
import shutil
import subprocess
import sys
import tempfile
import unittest

@unittest.skipUnless(sys.platform=='darwin' and shutil.which('swiftc'),'Darwin Swift required')
class NativeSocketTransportTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.temp=tempfile.TemporaryDirectory();folder=Path(cls.temp.name)
        text=(Path(__file__).parents[1]/'installer/NativeResolveControl.swift').read_text()
        writer=text[text.index('enum NativeSocketTransport'):text.index('enum NativeFullscreenFeedback')]
        source='import Foundation\nimport Darwin\n'+writer+'''
var sockets: [Int32] = [0,0]
precondition(socketpair(AF_UNIX, SOCK_STREAM, 0, &sockets) == 0)
signal(SIGPIPE, SIG_DFL)
let unsafe = CommandLine.arguments.contains("--unsafe")
if !unsafe { precondition(NativeSocketTransport.protect(sockets[0])) }
Darwin.close(sockets[1])
precondition(!NativeSocketTransport.write(sockets[0], data: Data([42])))
Darwin.close(sockets[0])
precondition(socketpair(AF_UNIX, SOCK_STREAM, 0, &sockets) == 0)
precondition(NativeSocketTransport.protect(sockets[0]))
precondition(NativeSocketTransport.write(sockets[0], data: Data([7])))
var value: UInt8 = 0
precondition(Darwin.recv(sockets[1], &value, 1, 0) == 1 && value == 7)
Darwin.close(sockets[0]); Darwin.close(sockets[1])
print("Disconnected client survived; next client works")
'''
        (folder/'main.swift').write_text(source);cls.binary=folder/'socket-test'
        subprocess.run(['swiftc','-module-cache-path','/private/tmp/gs-native-control-swift-cache',str(folder/'main.swift'),'-o',str(cls.binary)],check=True,capture_output=True)
    @classmethod
    def tearDownClass(cls):cls.temp.cleanup()
    def test_closed_client_does_not_exit_service_or_break_next_reply(self):
        result=subprocess.run([str(self.binary)],capture_output=True,text=True)
        self.assertEqual(result.returncode,0,result.stderr);self.assertIn('next client works',result.stdout)
    def test_unprotected_writer_reproduces_sigpipe_exit(self):
        result=subprocess.run([str(self.binary),'--unsafe'],capture_output=True,text=True)
        self.assertEqual(result.returncode,-13)

if __name__=='__main__':unittest.main()
