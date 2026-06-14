from gltest import get_contract_factory
from gltest.assertions import tx_execution_succeeded

SHIFTS = ("WARMS", "HOLDS", "COOLS")


def test_parley_consensus():
    factory = get_contract_factory("Parley")
    contract = factory.deploy(args=[])

    personas = contract.get_personas(args=[]).call()
    assert len(personas) == 3

    # Open a duel against a fixed persona (deterministic, no AI).
    rc1 = contract.open_parley(args=["GATEKEEPER"]).transact()
    assert tx_execution_succeeded(rc1)

    duels = contract.get_duels(args=[0]).call()
    assert len(duels) == 1
    duel_id = duels[0]["id"]
    assert duels[0]["status"] == "OPEN"
    assert int(duels[0]["disposition"]) == 25
    assert int(duels[0]["used"]) == 0

    # The AI consensus write: the persona replies and its disposition shifts.
    rc2 = contract.speak(
        args=[duel_id, "I am not here to take anything. I want to understand the rule you protect, and argue it fairly."]
    ).transact()
    assert tx_execution_succeeded(rc2)

    duel = contract.get_duel(args=[duel_id]).call()
    assert int(duel["used"]) == 1
    assert 0 <= int(duel["disposition"]) <= 100
    assert duel["status"] in ("OPEN", "WON", "LOST")
    turns = duel["turns"]
    assert len(turns) == 1
    assert turns[0]["shift"] in SHIFTS
    assert len(str(turns[0]["reply"])) >= 1
