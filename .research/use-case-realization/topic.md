# Use-Case Realization (December 2026)

## Question

SDD v2 settled a design (2026-12-03) in which a feature's project spec (intent, use cases, a
decision graph whose edges are the project criteria R1, R2, ...) is tied to code organized by
architecture, so one feature needs several pieces and one piece serves many features. Each feature
gets a `realization.md`: for each project criterion, a collaboration graph over pieces, written by
the implementation's Architect and held by the `implement` controller.

The Rational Unified Process (RUP) and UML have an older construct with nearly the same name: the
use-case realization. What is it, why did RUP need it, how did it fare in practice, and how does the
SDD v2 `realization.md` compare? Should SDD cite RUP, and is "realization" the right name?

## Scope

**In scope:**
- The RUP use-case realization: purpose, contents, trace to the use case, responsible role, timing
- How UML models it (collaboration, stereotype, realization or trace dependency)
- Why RUP separates the use-case model from the design model
- Known criticisms and what later practice (Use-Case 2.0, OpenUP) kept or dropped
- A comparison with the SDD v2 design and a recommendation on citing RUP

**Out of scope:**
- Redesigning the SDD v2 spec; this dossier informs it and does not edit it
- A full history of the Objectory/OOSE method
- Model-driven engineering tooling (round-trip engineering) beyond one pointer

## Source angles

- RUP's own documentation (archived copies of the Rational Unified Process web site, OpenUP/EPF)
- The OMG UML 2.5.1 specification, read directly from the PDF
- Jacobson, Booch, Rumbaugh, "The Unified Process," IEEE Software, May/June 1999 (the introductory
  chapter of *The Unified Software Development Process*)
- Critiques: Simons and Graham, "37 Things that Don't Work in Object-Oriented Modelling with UML"
- Use-Case 2.0 (Jacobson, Spence, Bittner) for the later practice

## Method and limits

Web search plus page fetches; the UML PDF was converted to text and searched. The 1992 book
(*Object-Oriented Software Engineering*), the 1999 book chapters on analysis and design, and
Kruchten's *The Rational Unified Process: An Introduction* were not available as text; claims that
would need them are marked unverified in the conclusion.
