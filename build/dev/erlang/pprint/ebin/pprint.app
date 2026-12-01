{application, pprint, [
    {vsn, "1.0.6"},
    {applications, [glam,
                    gleam_stdlib]},
    {description, "Pretty print values with style!"},
    {modules, [pprint,
               pprint@decoder,
               pprint_ffi]},
    {registered, []}
]}.
