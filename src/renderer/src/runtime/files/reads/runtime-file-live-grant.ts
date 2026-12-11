import { RuntimeRpcCallError } from '../../rpc/calls/runtime-rpc-result'
import {
  isRenewableGrantError,
  renewRestoredHostFileGrant,
  type TerminalArtifactGrantTarget
} from '../grants/runtime-terminal-artifact-grant'
import { statRemoteRuntimeFile, type RuntimeRemoteFileAddress } from './runtime-file-range-client'

/** The tab keeps the grant its read used, which the host expires; a lapsed one is renewed, never reported. */
export async function liveGrantId(
  remote: RuntimeRemoteFileAddress & { grantId: string },
  grant: TerminalArtifactGrantTarget
): Promise<string> {
  try {
    await statRemoteRuntimeFile(remote)
    return remote.grantId
  } catch (error) {
    // Why: hosts that stream granted chunks but predate their stat can't say; the download will.
    if (error instanceof RuntimeRpcCallError && error.code === 'method_not_found') {
      return remote.grantId
    }
    if (!isRenewableGrantError(error)) {
      throw error
    }
    return renewRestoredHostFileGrant({
      ...grant,
      expectedEnvironmentPairingRevision: remote.expectedEnvironmentPairingRevision
    })
  }
}
