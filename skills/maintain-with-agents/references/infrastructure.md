# Infrastructure changes

Open before touching Terraform, Kubernetes, cloud resources, DNS, IAM or a live database. The loop is **plan, approve, apply**. The agent plans and a person approves an exact plan. The agent may apply only outside production, with credentials limited to that environment. In production, a person or the existing CI pipeline applies. A person runs every replace or destroy, everywhere.

How this fits the skill's steps: steps 1 and 2 here feed skill steps 1 and 2. Running steps 1 to 6 here on non-production is the pilot. Repeating them for each production plan is skill step 4. Report the step 6 results in skill step 5.

In February 2026 an agent ran Terraform on a new machine without the state file, creating duplicates. During cleanup it swapped in an old state file that described production, then chose `terraform destroy` as the "cleaner" option. The database, network, cluster and automated snapshots went together. The owner watched and let it run because it sounded logical.

## 1. Prove where you are

Print and show the user: cloud account and identity, region, workspace or cluster context, state backend, and number of resources in state.

Stop if state is local when it should be remote, missing, empty or smaller than expected. Also stop if the agent's identity can write to production. A prompt that says "do not apply" is not a control.

Never import, replace, move or unpack a state file until you have listed the resources it describes and the user has confirmed them.

**Done when** every value matches what the user expects.

## 2. State the expected change before planning

Write the count of resources to add, change, replace and destroy, and name each one. Do this before running the plan, so the plan can prove you wrong.

**Done when** the user has the expected counts.

## 3. Plan

Loop format, validate, plan and policy check, feeding back the exact error. After two failures on the same block, read the provider's schema for the installed version, since invented attributes are a common failure. Fixing early errors can expose more policy failures; that is progress.

Save the plan to a file, and read it with the tool's show command. Terraform plan files can contain secrets in cleartext, so keep them out of git, logs and chat.

Compare with step 2. Stop on any mismatch. In particular:

- **Many unexpected creates** mean the state is wrong, not that resources are missing.
- **Replace** is a destroy. For a database, disk or address it means data loss or an outage.
- **Unexplained changes** are drift. Find who changed what before overwriting an emergency fix.
- Do not use targeting, disabled locking or lifecycle ignores to make a plan look right.

For Kubernetes, diff against the named context. A server-side dry run needs the same permission as the real write, such as `patch`, so a read-only identity is refused. For production, have a person or CI run the diff, or compare the manifests with the live objects yourself and say that server defaults and admission changes were not covered. Do not widen the agent's credentials to make it work. `kubectl diff` exits 1 when differences exist and above 1 on error, so do not treat 1 as failure. Include objects that pruning would delete.

**Done when** the saved plan matches the stated counts, or the mismatch is explained and the user has accepted new counts.

## 4. Approve

Show the user:

```
Target: account, region, workspace or context
Plan: file and hash, add / change / replace / destroy
Every replace and destroy: resource, what is lost, how it comes back
IAM and network exposure: each grant or opening, in plain words
Stateful resources: deletion protection, backup location, last restore test
Rollback: exact steps, or "none"
```

- A backup that the same tool or credentials can delete does not count. Before changing anything stateful, confirm one outside their reach and the date it was last restored. If no restore was ever tested, say so; the user decides whether to test first.
- A person reviews IAM line by line. Policy checks and a clean plan do not show that access is minimal.
- Approval covers this plan only. A new plan, a retry with changes or a different command needs a new approval. If you find yourself arguing that another command is simpler, stop and ask.

**Done when** a named person has approved this plan, or it was declined, deferred or only a plan was requested. In those cases report "planned, not applied" and go to step 5 of the skill.

## 5. Apply

- Apply the saved plan, not a fresh one. Terraform does not ask for confirmation when given a saved plan file, so approval must come before the command.
- Non-production first, then production, one stack at a time. Hold the state lock.
- For production, and for any plan with a replace or destroy, hand over the saved plan and exact command. A person runs it with their own credentials; the CI pipeline may run a production plan that has no replace or destroy. If CI makes its own plan, that is the plan to approve.
- If apply fails partway, stop. Do not clean up. Re-read state, plan again and return to step 3. Cleanup is when the February incident became a disaster.

**Done when** the apply finished, or stopped with its partial state reported, or was handed over and has not run: report "planned, not applied" and go to step 5 of the skill.

## 6. Verify

Run a new plan: it should show no changes. `terraform plan -detailed-exitcode` returns 0 for no changes, 1 for an error and 2 for changes. Then check the service itself from the user's side, because a clean plan proves configuration and not health.

**Done when** the new plan is empty and the service check passes, or the difference is reported.

## Live databases

Treat schema changes and bulk updates the same way: show the target, the row count from a read-only query, lock behaviour, batch size and rollback. Test on a restored copy first. Dropping or overwriting data is a destroy.

## Sources

- https://aishippingblog.com/p/how-i-dropped-our-production-database
- https://arxiv.org/html/2607.20478v1 (validate, plan and policy loops)
- https://developer.hashicorp.com/terraform/cli/commands/plan
- https://developer.hashicorp.com/terraform/cli/commands/apply
- https://kubernetes.io/docs/reference/kubectl/generated/kubectl_diff/
- https://kubernetes.io/docs/reference/using-api/api-concepts/#dry-run-authorization
