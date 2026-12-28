require 'xcodeproj'
project = Xcodeproj::Project.open('ios/App/App.xcodeproj')
target = project.targets.find { |t| t.name == 'App' } or abort 'App target not found'
group = project.main_group['App'] or abort 'App group not found'
name = 'PrivacyInfo.xcprivacy'
unless group.files.any? { |f| f.path == name }
  target.resources_build_phase.add_file_reference(group.new_file(name))
  project.save
end
